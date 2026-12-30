"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { churchToday } from "@/lib/calendar";
import { getCurrentMember } from "@/lib/current-member";
import { createClient } from "@/lib/supabase/server";
import { isFacebookShareLink, readVideoLink, videoColumns, videoUrl, type VideoSource } from "@/lib/video-links";

/** A key under "videoEditor.errors" in the messages files. */
export type VideoProblem = "link" | "youtubeOnly" | "unavailable" | "duplicate" | "title" | "date" | "future" | "login" | "failed";

const videoSchema = z.object({
  link: z.string().max(2000),
  title: z.string().trim().max(200),
  date: z.string(),
});
export type VideoInput = z.input<typeof videoSchema>;

/** Follows a Facebook share link to the video it's for. Gives back the plain link if Facebook won't say. */
async function followShareLink(source: VideoSource): Promise<VideoSource> {
  if (source.site !== "other") return source;
  let link = source.url;
  try {
    // The check on every step keeps this from opening any address but Facebook's.
    for (let step = 0; step < 4 && isFacebookShareLink(link); step++) {
      const response = await fetch(link, { redirect: "manual", signal: AbortSignal.timeout(5000) });
      const next = new URL(response.headers.get("location") ?? link, link);
      // Facebook may send us to its login page, with the video's address inside.
      link = (next.pathname.startsWith("/login") && next.searchParams.get("next")) || next.href;
      const found = readVideoLink(link);
      if (found?.site === "facebook") return found;
    }
  } catch (error) {
    console.error("Could not follow the Facebook link", error);
  }
  return source;
}

/** Asks YouTube for a video's title. Empty if YouTube can't be reached, so the pastor can type one. */
async function youtubeTitle(source: VideoSource): Promise<{ title: string } | "unavailable"> {
  try {
    const response = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(videoUrl(source))}`,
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

/**
 * Finds out more about a pasted link: its title if it's on YouTube, and which
 * video a Facebook share link is for. "unavailable" means a YouTube video is
 * private, deleted, or not allowed on other websites.
 */
export async function lookUpVideo(
  link: string,
): Promise<{ title: string; source: VideoSource } | "unavailable" | null> {
  const source = readVideoLink(String(link));
  if (!source || !(await getCurrentMember())?.isStaff) return null;
  if (source.site !== "youtube") return { title: "", source: await followShareLink(source) };
  const answer = await youtubeTitle(source);
  return answer === "unavailable" ? answer : { ...answer, source };
}

/** Adds a video, or changes the one with this id. Returns what went wrong, or null. */
export async function saveVideo(id: string | null, input: VideoInput): Promise<VideoProblem | null> {
  const parsed = videoSchema.safeParse(input);
  if (!parsed.success || (id !== null && !z.uuid().safeParse(id).success)) return "failed";
  const { link, title, date } = parsed.data;

  const source = readVideoLink(link);
  if (!source) return "link";
  if (!title) return "title";
  if (!z.iso.date().safeParse(date).success) return "date";
  if (date > churchToday()) return "future";
  try {
    const member = await getCurrentMember();
    if (!member) return "login";
    if (!member.isStaff) return "failed";
    const row = { ...videoColumns(await followShareLink(source)), title, preached_on: date };
    const videos = (await createClient()).from("sermons");
    const write = (values: typeof row | Omit<typeof row, "link">) =>
      (id ? videos.update(values).eq("id", id) : videos.insert(values)).select("id");
    let { data, error } = await write(row);
    // The database doesn't have the "link" column yet (20261230040000_video_links.sql), so only YouTube works.
    if (error?.code === "PGRST204") {
      if (row.link !== null) return "youtubeOnly";
      ({ data, error } = await write({ youtube_id: row.youtube_id, title, preached_on: date }));
    }
    if (error?.code === "23505") return "duplicate";
    if (error) throw error;
    // The database skips rows this person may not change, without an error.
    if (!data?.length) return "failed";
  } catch (error) {
    console.error("Could not save the video", error);
    return "failed";
  }
  return null;
}

/** Deletes a video from the site. The video stays where it was posted. Returns what went wrong, or null. */
export async function deleteVideo(id: string): Promise<"login" | "failed" | null> {
  if (!z.uuid().safeParse(id).success) return "failed";
  try {
    const member = await getCurrentMember();
    if (!member) return "login";
    if (!member.isStaff) return "failed";
    const { error } = await (await createClient()).from("sermons").delete().eq("id", id);
    if (error) throw error;
  } catch (error) {
    console.error("Could not delete the video", error);
    return "failed";
  }
  refresh();
  return null;
}
