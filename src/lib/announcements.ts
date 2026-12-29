import "server-only";
import type { z } from "zod";
import { MEDIA_BUCKET } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";
import type { listAnnouncementsSchema } from "@/lib/validation";

const COLUMNS =
  "id, title, body, language, translations, category, event_at, status, created_at, group:groups(id, slug, name), media:announcement_media(id, kind, storage_path, instagram_url, position)";

type Supabase = Awaited<ReturnType<typeof createClient>>;
type MediaRow = {
  id: string;
  kind: "audio" | "video" | "instagram";
  storage_path: string | null;
  instagram_url: string | null;
};

/** Gives each file the address people can play it from. */
function withMediaUrls<T extends { media: MediaRow[] }>(supabase: Supabase, { media, ...announcement }: T) {
  const bucket = supabase.storage.from(MEDIA_BUCKET);
  return {
    ...announcement,
    media: media.map(({ id, kind, storage_path, instagram_url }) => ({
      id,
      kind,
      storagePath: storage_path,
      url: storage_path ? bucket.getPublicUrl(storage_path).data.publicUrl : instagram_url,
    })),
  };
}

/**
 * Newest announcements first, each with its group and media. Server components
 * can call this directly instead of going through the API.
 */
export async function listAnnouncements(filters: z.output<typeof listAnnouncementsSchema>, limit = 50) {
  const supabase = await createClient();
  let query = supabase
    .from("announcements")
    .select(COLUMNS)
    .eq("status", filters.status)
    .order("created_at", { ascending: false })
    .order("position", { referencedTable: "announcement_media" })
    .limit(limit);
  if (filters.category) query = query.eq("category", filters.category);
  if (filters.groupId) query = query.eq("group_id", filters.groupId);

  const { data, error } = await query;
  if (error) return { error };
  return { announcements: data.map((row) => withMediaUrls(supabase, row)) };
}

/** One announcement, or null if it doesn't exist or this person may not see it. */
export async function getAnnouncement(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("announcements")
    .select(COLUMNS)
    .eq("id", id)
    .order("position", { referencedTable: "announcement_media" })
    .maybeSingle();
  if (error) throw error;
  return data && withMediaUrls(supabase, data);
}

export type Announcement = NonNullable<Awaited<ReturnType<typeof getAnnouncement>>>;
