"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { routing } from "@/i18n/routing";
import type { AnnouncementText } from "@/lib/announcement-text";
import { churchToday, weekOf } from "@/lib/calendar";
import { getCurrentMember } from "@/lib/current-member";
import { createClient } from "@/lib/supabase/server";

/** A key under "calendarEditor.errors" in the messages files. */
export type EventProblem = "title" | "date" | "past" | "start" | "end" | "login" | "failed";

const time = z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/);
const text = z.object({ title: z.string().trim().max(200), body: z.string().trim().max(2000) });

const eventSchema = z.object({
  texts: z.record(z.enum(routing.locales), text),
  /** 0 is Sunday. Null when it happens once. */
  weekday: z.int().min(0).max(6).nullable(),
  /** Null when it happens every week. */
  date: z.iso.date().nullable(),
  start: time,
  end: time.nullable(),
});
export type EventInput = z.input<typeof eventSchema>;

/** Adds an event, or changes the one with this id. Returns what went wrong, or null. */
export async function saveEvent(id: string | null, input: EventInput): Promise<EventProblem | null> {
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success || (id !== null && !z.uuid().safeParse(id).success)) return "failed";
  const { texts, weekday, date, start, end } = parsed.data;

  const written = routing.locales.filter((locale) => texts[locale].title || texts[locale].body);
  if (written.length === 0 || written.some((locale) => !texts[locale].title)) return "title";
  if ((weekday === null) === (date === null)) return "date";
  if (date && date < weekOf(churchToday())[0]) return "past";
  if (end && end.slice(0, 5) <= start.slice(0, 5)) return "end";

  const [language, ...others] = written;
  const row = {
    ...texts[language],
    language,
    translations: Object.fromEntries(others.map((locale): [string, AnnouncementText] => [locale, texts[locale]])),
    weekday,
    event_date: date,
    start_time: start,
    end_time: end,
  };

  try {
    const member = await getCurrentMember();
    if (!member) return "login";
    const events = (await createClient()).from("events");
    const { data, error } = await (id ? events.update(row).eq("id", id) : events.insert(row)).select("id");
    if (error) throw error;
    // The database skips rows this person may not change, without an error.
    if (data.length === 0) return "failed";
  } catch (error) {
    console.error("Could not save the event", error);
    return "failed";
  }
  return null;
}

/** Deletes an event. Returns what went wrong, or null. */
export async function deleteEvent(id: string): Promise<"login" | "failed" | null> {
  if (!z.uuid().safeParse(id).success) return "failed";
  try {
    const member = await getCurrentMember();
    if (!member) return "login";
    if (!member.isStaff) return "failed";
    const { error } = await (await createClient()).from("events").delete().eq("id", id);
    if (error) throw error;
  } catch (error) {
    console.error("Could not delete the event", error);
    return "failed";
  }
  refresh();
  return null;
}
