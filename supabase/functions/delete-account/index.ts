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

  // Transfer ownership of any surviving shared challenge before the
  // profile is deleted. This keeps at least one active member able to manage it.
  const { data: ownedChallenges, error: ownedError } = await admin.from("challenges")
    .select("id").eq("creator_id", user.id);
  if (ownedError) {
    console.error("Could not enumerate owned challenges:", ownedError.message);
    return json({ error: "Could not prepare shared challenges for account deletion" }, 502, origin);
  }

  for (const challenge of ownedChallenges ?? []) {
    const { data: successors, error: successorError } = await admin.from("challenge_members")
      .select("user_id")
      .eq("challenge_id", challenge.id)
      .neq("user_id", user.id)
      .is("left_at", null)
      .order("joined_at", { ascending: true })
      .limit(1);
    if (successorError) {
      console.error("Could not find a successor for challenge:", successorError.message);
      return json({ error: "Could not transfer challenge ownership. The account has not been deleted; please retry." }, 502, origin);
    }

    const successor = successors?.[0]?.user_id;
    if (successor) {
      const { error: challengeError } = await admin.from("challenges")
        .update({ creator_id: successor }).eq("id", challenge.id);
      if (challengeError) {
        console.error("Could not transfer challenge creator:", challengeError.message);
        return json({ error: "Could not transfer challenge ownership. The account has not been deleted; please retry." }, 502, origin);
      }
      const { error: roleError } = await admin.from("challenge_members")
        .update({ role: "creator" }).eq("challenge_id", challenge.id).eq("user_id", successor);
      if (roleError) {
        console.error("Could not promote successor to challenge creator:", roleError.message);
        return json({ error: "Could not transfer challenge ownership. The account has not been deleted; please retry." }, 502, origin);
      }
    } else {
      // No active crew remains. Keep the challenge record but close it; deleting
      // it could orphan private Story media owned by former members.
      const { error: closeError } = await admin.from("challenges")
        .update({ creator_id: null, status: "ended" }).eq("id", challenge.id);
      if (closeError) {
        console.error("Could not close solo challenge:", closeError.message);
        return json({ error: "Could not close your solo challenges. The account has not been deleted; please retry." }, 502, origin);
      }
    }
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) {
    console.error("Could not delete Auth user:", deleteError.message);
    return json({ error: "Could not delete account. Please retry." }, 502, origin);
  }

  return json({ deleted: true }, 200, origin);
});
