import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set(
  (Deno.env.get("APP_ORIGINS") ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

const corsHeadersFor = (origin: string | null) => {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  };
  if (origin && allowedOrigins.size === 0) {
    // Development fallback only. Set APP_ORIGINS before production deployment.
    headers["Access-Control-Allow-Origin"] = "*";
  } else if (origin && allowedOrigins.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
};

const json = (body: Record<string, unknown>, status = 200, origin: string | null = null) =>
  Response.json(body, { status, headers: corsHeadersFor(origin) });

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin");
  if (origin && allowedOrigins.size > 0 && !allowedOrigins.has(origin)) {
    return json({ error: "Origin is not allowed" }, 403, origin);
  }

  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeadersFor(origin) });
  }
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405, origin);
  }

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return json({ error: "Authentication required" }, 401, origin);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error("Story deletion is missing server configuration.");
    return json({ error: "Server is not configured" }, 500, origin);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  const user = userData.user;
  if (userError || !user) {
    return json({ error: "Invalid session" }, 401, origin);
  }

  let body: { storyId?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400, origin);
  }

  const storyId = typeof body.storyId === "string" ? body.storyId : "";
  if (!UUID_RE.test(storyId)) {
    return json({ error: "Invalid story ID" }, 400, origin);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: story, error: storyError } = await admin
    .from("stories")
    .select("id, author_id, storage_path")
    .eq("id", storyId)
    .maybeSingle();

  if (storyError) {
    console.error("Could not load Story for deletion:", storyError.message);
    return json({ error: "Could not load Story" }, 502, origin);
  }
  if (!story || story.author_id !== user.id) {
    // Do not disclose whether another member's Story exists.
    return json({ error: "Story not found" }, 404, origin);
  }

  // Removing the same path again is safe if a previous request removed the
  // object but failed before deleting the Story row.
  const { error: storageError } = await admin.storage
    .from("crew-stories")
    .remove([story.storage_path]);

  if (storageError) {
    console.error("Could not remove Story media:", storageError.message);
    return json({ error: "Could not remove Story photo" }, 502, origin);
  }

  const { error: deleteError } = await admin
    .from("stories")
    .delete()
    .eq("id", storyId)
    .eq("author_id", user.id);

  if (deleteError) {
    console.error("Could not delete Story metadata:", deleteError.message);
    return json({ error: "Photo removed; Story metadata cleanup failed" }, 502, origin);
  }

  return json({ deleted: true }, 200, origin);
});
