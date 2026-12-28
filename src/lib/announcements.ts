import "server-only";
import type { z } from "zod";
import { MEDIA_BUCKET } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";
import type { listAnnouncementsSchema } from "@/lib/validation";

/**
 * Newest announcements first, each with its group and media. Server components
 * can call this directly instead of going through the API.
 */
export async function listAnnouncements(filters: z.output<typeof listAnnouncementsSchema>) {
  const supabase = await createClient();
  let query = supabase
    .from("announcements")
    .select(
      "id, title, body, category, event_at, status, created_at, group:groups(id, slug, name), media:announcement_media(id, kind, storage_path, instagram_url, position)",
    )
    .eq("status", filters.status)
    .order("created_at", { ascending: false })
    .order("position", { referencedTable: "announcement_media" })
    .limit(50);
  if (filters.category) query = query.eq("category", filters.category);
  if (filters.groupId) query = query.eq("group_id", filters.groupId);

  const { data, error } = await query;
  if (error) return { error };

  const bucket = supabase.storage.from(MEDIA_BUCKET);
  const announcements = data.map(({ media, ...announcement }) => ({
    ...announcement,
    media: media.map(({ id, kind, storage_path, instagram_url }) => ({
      id,
      kind,
      url: storage_path ? bucket.getPublicUrl(storage_path).data.publicUrl : instagram_url,
    })),
  }));
  return { announcements };
}
