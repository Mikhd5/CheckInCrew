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
  const timeZone = deviceTimeZone();
  // Auth profile provisioning is handled by the database trigger. If the
  // profile is temporarily unavailable, return the device zone and let the
  // caller surface any later RLS/query error normally.
  const { data, error } = await import("./supabase").then(({ supabase }) =>
    supabase!.from("profiles").select("timezone").eq("id", userId).maybeSingle(),
  );
  if (error) throw error;
  if (!data) throw new Error("Your CheckInCrew profile is not ready yet. Please sign out and sign in again.");
  if (data.timezone !== timeZone) {
    const { error: updateError } = await import("./supabase").then(({ supabase }) =>
      supabase!.from("profiles").update({ timezone: timeZone }).eq("id", userId),
    );
    if (updateError) throw updateError;
  }
  return timeZone;
}
