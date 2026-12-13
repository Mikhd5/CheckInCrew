import { createClient } from "npm:@supabase/supabase-js@2";

type ExpiredStory = {
  story_id: string;
  storage_path: string;
};

const json = (body: Record<string, unknown>, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const cronSecret = Deno.env.get("CRON_SECRET");
  const authorization = request.headers.get("authorization") ?? "";
  if (!cronSecret || authorization !== `Bearer ${cronSecret}`) {
    return json({ error: "Unauthorized" }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Story cleanup is missing server configuration.");
    return json({ error: "Server is not configured" }, 500);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error: listError } = await supabase.rpc(
    "list_expired_stories_for_cleanup",
  );
  if (listError) {
    console.error("Could not list expired stories:", listError.message);
    return json({ error: "Could not list expired stories" }, 502);
  }

  const stories = (data ?? []) as ExpiredStory[];
  if (stories.length === 0) {
    return json({ processed: 0, removed: 0 });
  }

  let removed = 0;
  // The SQL RPC deliberately caps a batch at 1,000 paths, matching the
  // Supabase Storage API remove() limit.
  const paths = stories.map((story) => story.storage_path);
  const ids = stories.map((story) => story.story_id);

  // Read only the Storage metadata table to avoid re-removing objects that
  // a previous overlapping cleanup invocation has already removed.
  const { data: objects, error: lookupError } = await supabase
    .from("storage.objects")
    .select("name")
    .eq("bucket_id", "crew-stories")
    .in("name", paths);

  if (lookupError) {
    console.error("Could not inspect expired story media:", lookupError.message);
    return json({ error: "Could not inspect expired story media" }, 502);
  }

  const existingPaths = (objects ?? []).map((object) => object.name);
  if (existingPaths.length > 0) {
    const { error: storageError } = await supabase.storage
      .from("crew-stories")
      .remove(existingPaths);

    if (storageError) {
      console.error("Could not remove expired story media:", storageError.message);
      return json({ error: "Could not remove expired story media" }, 502);
    }
  }

  // Delete relational rows only after Storage API removal succeeds. This
  // cascades to views/reactions without orphaning physical files.
  const { data: finalized, error: finalizeError } = await supabase.rpc(
    "finalize_expired_story_cleanup",
    { p_story_ids: ids },
  );

  if (finalizeError) {
    console.error("Could not finalize expired stories:", finalizeError.message);
    return json({ error: "Media removed; story metadata cleanup will retry" }, 502);
  }

  removed = Number(finalized ?? 0);
  return json({ processed: stories.length, removed });
});
