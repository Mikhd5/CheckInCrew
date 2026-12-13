import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set(
  (Deno.env.get("APP_ORIGINS") ?? "").split(",").map((origin) => origin.trim()).filter(Boolean),
);
const headersFor = (origin: string | null) => {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  };
  if (origin && allowedOrigins.size === 0) headers["Access-Control-Allow-Origin"] = "*";
  else if (origin && allowedOrigins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
};
const json = (body: Record<string, unknown>, status = 200, origin: string | null = null) =>
  Response.json(body, { status, headers: headersFor(origin) });

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin");
  if (origin && allowedOrigins.size > 0 && !allowedOrigins.has(origin)) {
    return json({ error: "Origin is not allowed" }, 403, origin);
  }
  if (request.method === "OPTIONS") return new Response("ok", { headers: headersFor(origin) });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, origin);

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "Authentication required" }, 401, origin);

  let body: { confirm?: unknown };
  try { body = await request.json(); } catch { return json({ error: "Invalid JSON body" }, 400, origin); }
  if (body.confirm !== true) return json({ error: "Explicit account deletion confirmation is required" }, 400, origin);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publishableKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !publishableKey || !serviceRoleKey) {
    console.error("Account deletion is missing server configuration.");
    return json({ error: "Server is not configured" }, 500, origin);
  }

  const userClient = createClient(supabaseUrl, publishableKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  const user = userData.user;
  if (userError || !user) return json({ error: "Invalid session" }, 401, origin);

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Remove private Story media through the Storage API before deleting the
  // profile rows. Do not delete storage.objects directly with SQL.
  const paths: string[] = [];
  let offset = 0;
  while (true) {
    const { data, error } = await admin.from("stories")
      .select("storage_path").eq("author_id", user.id)
      .order("created_at", { ascending: true })
      .range(offset, offset + 999);
    if (error) {
      console.error("Could not enumerate Story media for account deletion:", error.message);
      return json({ error: "Could not prepare Story media for deletion" }, 502, origin);
    }
    const page = (data ?? []).map((row) => row.storage_path).filter((path): path is string => typeof path === "string");
    paths.push(...page);
    if (page.length < 1000) break;
    offset += page.length;
  }

  for (let index = 0; index < paths.length; index += 1000) {
    const batch = paths.slice(index, index + 1000);
    if (batch.length === 0) continue;
    const { error } = await admin.storage.from("crew-stories").remove(batch);
    if (error) {
      console.error("Could not remove private Story media:", error.message);
      return json({ error: "Could not remove all private Story photos. The account has not been deleted; please retry." }, 502, origin);
    }
  }

  const { error: storiesError } = await admin.from("stories").delete().eq("author_id", user.id);
  if (storiesError) {
    console.error("Could not remove Story records:", storiesError.message);
    return json({ error: "Story photos were removed but account cleanup could not continue. Please retry." }, 502, origin);
  }

  // The BEFORE DELETE trigger in 20261213_account_deletion.sql transfers
  // shared challenges atomically or closes solo challenges in the Auth transaction.

  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) {
    console.error("Could not delete Auth user:", deleteError.message);
    return json({ error: "Could not delete account. Please retry." }, 502, origin);
  }

  return json({ deleted: true }, 200, origin);
});
