import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};

const json = (body: Record<string, unknown>, status = 200) =>
  Response.json(body, { status, headers: corsHeaders });

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return json({ error: "Authentication required" }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error("Story deletion is missing server configuration.");
    return json({ error: "Server is not configured" }, 500);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  const user = userData.user;
  if (userError || !user) {
    return json({ error: "Invalid session" }, 401);
  }

  let body: { storyId?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const storyId = typeof body.storyId === "string" ? body.storyId : "";
  if (!UUID_RE.test(storyId)) {
    return json({ error: "Invalid story ID" }, 400);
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
    return json({ error: "Could not load Story" }, 502);
  }
  if (!story || story.author_id !== user.id) {
    // Do not disclose whether another member's Story exists.
    return json({ error: "Story not found" }, 404);
  }

  const { data: mediaObject, error: mediaLookupError } = await admin
    .from("storage.objects")
    .select("name")
    .eq("bucket_id", "crew-stories")
    .eq("name", story.storage_path)
    .maybeSingle();

  if (mediaLookupError) {
    console.error("Could not inspect Story media:", mediaLookupError.message);
    return json({ error: "Could not inspect Story photo" }, 502);
  }

  // A retry after a successful Storage API removal can safely finish the row delete.
  if (mediaObject) {
    const { error: storageError } = await admin.storage
      .from("crew-stories")
      .remove([story.storage_path]);

    if (storageError) {
      console.error("Could not remove Story media:", storageError.message);
      return json({ error: "Could not remove Story photo" }, 502);
    }
  }

  const { error: deleteError } = await admin
    .from("stories")
    .delete()
    .eq("id", storyId)
    .eq("author_id", user.id);

  if (deleteError) {
    console.error("Could not delete Story metadata:", deleteError.message);
    return json({ error: "Photo removed; Story metadata cleanup failed" }, 502);
  }

  return json({ deleted: true });
});
