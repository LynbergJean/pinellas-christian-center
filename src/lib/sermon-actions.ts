"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { churchToday } from "@/lib/calendar";
import { getCurrentMember } from "@/lib/current-member";
import { createClient } from "@/lib/supabase/server";
import { youtubeId, youtubeUrl } from "@/lib/youtube";

/** A key under "sermonEditor.errors" in the messages files. */
export type SermonProblem = "link" | "unavailable" | "duplicate" | "title" | "date" | "future" | "login" | "failed";

const sermonSchema = z.object({
  link: z.string().max(2000),
  title: z.string().trim().max(200),
  date: z.string(),
});
export type SermonInput = z.input<typeof sermonSchema>;

/**
 * Asks YouTube for a video's title. "unavailable" means the video is private,
 * deleted, or not allowed on other websites. If YouTube can't be reached, the
 * title is empty and the pastor can type one.
 */
export async function lookUpVideo(link: string): Promise<{ title: string } | "unavailable"> {
  const id = youtubeId(String(link));
  if (!id || !(await getCurrentMember())?.isStaff) return { title: "" };
  try {
    const response = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(youtubeUrl(id))}`,
      { signal: AbortSignal.timeout(5000) },
    );
    if ([400, 401, 403, 404].includes(response.status)) return "unavailable";
    if (!response.ok) return { title: "" };
    const video = z.object({ title: z.string() }).parse(await response.json());
    return { title: video.title.trim().slice(0, 200) };
  } catch (error) {
    console.error("Could not ask YouTube about the video", error);
    return { title: "" };
  }
}

/** Adds a sermon, or changes the one with this id. Returns what went wrong, or null. */
export async function saveSermon(id: string | null, input: SermonInput): Promise<SermonProblem | null> {
  const parsed = sermonSchema.safeParse(input);
  if (!parsed.success || (id !== null && !z.uuid().safeParse(id).success)) return "failed";
  const { link, title, date } = parsed.data;

  const videoId = youtubeId(link);
  if (!videoId) return "link";
  if (!title) return "title";
  if (!z.iso.date().safeParse(date).success) return "date";
  if (date > churchToday()) return "future";
  const row = { youtube_id: videoId, title, preached_on: date };

  try {
    const member = await getCurrentMember();
    if (!member) return "login";
    const sermons = (await createClient()).from("sermons");
    const { data, error } = await (id ? sermons.update(row).eq("id", id) : sermons.insert(row)).select("id");
    if (error?.code === "23505") return "duplicate";
    if (error) throw error;
    // The database skips rows this person may not change, without an error.
    if (data.length === 0) return "failed";
  } catch (error) {
    console.error("Could not save the sermon", error);
    return "failed";
  }
  return null;
}

/** Deletes a sermon from the site. The video stays on YouTube. Returns what went wrong, or null. */
export async function deleteSermon(id: string): Promise<"login" | "failed" | null> {
  if (!z.uuid().safeParse(id).success) return "failed";
  try {
    const member = await getCurrentMember();
    if (!member) return "login";
    if (!member.isStaff) return "failed";
    const { error } = await (await createClient()).from("sermons").delete().eq("id", id);
    if (error) throw error;
  } catch (error) {
    console.error("Could not delete the sermon", error);
    return "failed";
  }
  refresh();
  return null;
}
