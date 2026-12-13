import { supabase } from "./supabase";

export function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

export function dateInTimeZone(timeZone: string, date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value || "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export async function syncProfileTimeZone(userId: string): Promise<string> {
  if (!supabase) throw new Error("Supabase is not configured.");
  const timeZone = deviceTimeZone();
  const { data, error } = await supabase.from("profiles")
    .select("timezone").eq("id", userId).maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Your CheckInCrew profile is not ready yet. Please sign out and sign in again.");
  if (data.timezone !== timeZone) {
    const { error: updateError } = await supabase.from("profiles")
      .update({ timezone: timeZone }).eq("id", userId);
    if (updateError) throw updateError;
  }
  return timeZone;
}
