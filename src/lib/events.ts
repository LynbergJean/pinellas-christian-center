import "server-only";
import { createClient } from "@/lib/supabase/server";

const COLUMNS = "id, title, body, language, translations, weekday, event_date, start_time, end_time";

/** Every weekly event, and the one-time events from the first day on, up to the last day if there is one. */
export async function listEvents(firstDay: string, lastDay?: string) {
  const supabase = await createClient();
  const oneTime = lastDay
    ? `and(event_date.gte.${firstDay},event_date.lte.${lastDay})`
    : `event_date.gte.${firstDay}`;
  const { data, error } = await supabase
    .from("events")
    .select(COLUMNS)
    .or(`weekday.not.is.null,${oneTime}`)
    .order("weekday")
    .order("event_date")
    .order("start_time");
  // Show a message instead of crashing, so the rest of the page still works.
  if (error) console.error("Could not load the calendar", error);
  return data;
}

/** One event, or null if it doesn't exist. */
export async function getEvent(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("events").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
}

export type CalendarEvent = NonNullable<Awaited<ReturnType<typeof getEvent>>>;
