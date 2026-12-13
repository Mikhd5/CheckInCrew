import * as ImageManipulator from "expo-image-manipulator";
import { supabase } from "../../lib/supabase";

export type StoryReaction = "heart" | "fire" | "muscle" | "clap";
export type Story = {
  id: string;
  author_id: string;
  challenge_id: string | null;
  seen_by_me: boolean;
  challenge_title: string;
  my_reaction: StoryReaction | null;
  reaction_counts: Record<StoryReaction, number>;
  caption: string;
  created_at: string;
  expires_at: string;
  storage_path: string;
  media_url: string;
  author_name: string;
  username: string;
};

function uuid() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const random = Math.random() * 16 | 0;
    return (char === "x" ? random : (random & 3 | 8)).toString(16);
  });
}

export async function fetchCommunityStories(): Promise<Story[]> {
  const client = supabase;
  if (!client) throw new Error("Supabase is not configured.");
  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) return [];
  const { data, error } = await client.from("stories")
    .select("id,author_id,challenge_id,caption,created_at,expires_at,storage_path,profiles!stories_author_id_fkey(display_name,username),challenges!stories_challenge_id_fkey(title)")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false }).limit(40);
  if (error) throw error;
  const storyIds=(data||[]).map((row:any)=>row.id);
  let seenIds=new Set<string>();
  const myReactions=new Map<string,StoryReaction>();
  const reactionCounts=new Map<string,Record<StoryReaction,number>>();
  if(storyIds.length){
    const [viewsResult,reactionsResult]=await Promise.all([
      client.from("story_views").select("story_id").eq("viewer_id",userData.user.id).in("story_id",storyIds),
      client.from("story_reactions").select("story_id,user_id,reaction").in("story_id",storyIds),
    ]);
    if(viewsResult.error)throw viewsResult.error;
    if(reactionsResult.error)throw reactionsResult.error;
    seenIds=new Set((viewsResult.data||[]).map((view:any)=>view.story_id));
    for(const row of reactionsResult.data||[]){
      const counts=reactionCounts.get(row.story_id)||{heart:0,fire:0,muscle:0,clap:0};
      if(row.reaction in counts)counts[row.reaction as StoryReaction]++;
      reactionCounts.set(row.story_id,counts);
      if(row.user_id===userData.user.id)myReactions.set(row.story_id,row.reaction as StoryReaction);
    }
  }
  const stories = await Promise.all((data || []).map(async (row: any) => {
    const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    const challenge = Array.isArray(row.challenges) ? row.challenges[0] : row.challenges;
    const { data: signed, error: signedError } = await client.storage
      .from("crew-stories").createSignedUrl(row.storage_path, 60 * 60);
    if (signedError) throw signedError;
    return {
      id: row.id, author_id: row.author_id, challenge_id: row.challenge_id, seen_by_me: seenIds.has(row.id), challenge_title: challenge?.title || "Saved privately", my_reaction: myReactions.get(row.id)||null, reaction_counts: reactionCounts.get(row.id)||{heart:0,fire:0,muscle:0,clap:0}, caption: row.caption || "",
      created_at: row.created_at, expires_at: row.expires_at,
      storage_path: row.storage_path, media_url: signed.signedUrl,
      author_name: profile?.display_name || "Crew member", username: profile?.username || "",
    } satisfies Story;
  }));
  return stories;
}

export async function publishStory(imageUri: string, caption: string, challengeId: string): Promise<void> {
  if (!challengeId) throw new Error("Choose a private challenge to share this Story with.");
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  const user = userData.user;
  if (!user) throw new Error("Please sign in before sharing a Story.");
  const resized = await ImageManipulator.manipulateAsync(
    imageUri, [{ resize: { width: 1080 } }],
    { compress: 0.78, format: ImageManipulator.SaveFormat.JPEG },
  );
  const response = await fetch(resized.uri);
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength > 5 * 1024 * 1024) throw new Error("This Story photo is larger than 5 MB after compression. Choose another photo.");
  const id = uuid();
  const path = `${user.id}/${id}.jpg`;
  const { error: uploadError } = await supabase.storage.from("crew-stories").upload(path, bytes, {
    contentType: "image/jpeg", cacheControl: "300", upsert: false,
  });
  if (uploadError) throw uploadError;
  const { error: insertError } = await supabase.from("stories").insert({
    id, author_id: user.id, challenge_id: challengeId, storage_path: path, caption: caption.trim().slice(0, 120),
  });
  if (insertError) {
    await supabase.storage.from("crew-stories").remove([path]);
    throw insertError;
  }
}

export async function markStorySeen(storyId: string): Promise<void> {
  if (!supabase) return;
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return;
  const { error } = await supabase.from("story_views").insert({ story_id: storyId, viewer_id: userData.user.id });
  if (error && error.code !== "23505") throw error;
}

export async function reactToStory(storyId: string, reaction: StoryReaction): Promise<StoryReaction | null> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error("Please sign in again.");
  const { data: previousRow, error: previousError } = await supabase.from("story_reactions").select("reaction").eq("story_id", storyId).eq("user_id", userData.user.id).maybeSingle();
  if (previousError) throw previousError;
  const { error } = await supabase.from("story_reactions").upsert(
    { story_id: storyId, user_id: userData.user.id, reaction },
    { onConflict: "story_id,user_id" },
  );
  if (error) throw error;
  return (previousRow?.reaction as StoryReaction | undefined) || null;
}

export async function deleteStory(storyId: string): Promise<void> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.functions.invoke("delete-story", { body: { storyId } });
  if (error) throw error;
}