import { z } from "zod";
import { databaseError, errorResponse, readBody } from "@/lib/api";
import { getCurrentMember } from "@/lib/current-member";
import { MEDIA_BUCKET, mediaRow, type MediaInput } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";
import { updateAnnouncementSchema } from "@/lib/validation";

type Supabase = Awaited<ReturnType<typeof createClient>>;
type Context = RouteContext<"/api/announcements/[id]">;

// The database hides rows people may not touch, so "not yours" and "doesn't
// exist" both come back as 404.
const notFound = () => errorResponse(404, "Announcement not found");

/** Adds the new items first, so a failure halfway never loses what was already there. */
async function replaceMedia(supabase: Supabase, id: string, wanted: MediaInput[]) {
  const { data: current, error } = await supabase
    .from("announcement_media")
    .select("id, storage_path, instagram_url, position")
    .eq("announcement_id", id);
  if (error) return error;

  const isSame = (row: (typeof current)[number], item: MediaInput) =>
    item.kind === "instagram" ? row.instagram_url === item.url : row.storage_path === item.storagePath;
  const added = wanted.filter((item) => !current.some((row) => isSame(row, item)));
  const removed = current.filter((row) => !wanted.some((item) => isSame(row, item)));

  if (added.length > 0) {
    const next = Math.max(-1, ...current.map((row) => row.position)) + 1;
    const { error: addError } = await supabase
      .from("announcement_media")
      .insert(added.map((item, index) => mediaRow(id, item, next + index)));
    if (addError) return addError;
  }
  if (removed.length > 0) {
    const { error: removeError } = await supabase
      .from("announcement_media")
      .delete()
      .in("id", removed.map((row) => row.id));
    if (removeError) return removeError;
    await deleteFiles(supabase, removed);
  }
  return null;
}

async function deleteFiles(supabase: Supabase, media: { storage_path: string | null }[]) {
  const paths = media.flatMap((item) => item.storage_path ?? []);
  if (paths.length === 0) return;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).remove(paths);
  // The website no longer shows these, so a leftover file only wastes space.
  if (error) console.error("Could not delete files", paths, error);
}

/**
 * Edit an announcement, or approve one by sending { "status": "published" }.
 * A `media` list replaces the old one: anything left out of it is deleted.
 */
export async function PATCH(request: Request, { params }: Context) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return notFound();
  const member = await getCurrentMember();
  if (!member) return errorResponse(401, "Please log in first");

  const { data: input, response } = await readBody(request, updateAnnouncementSchema);
  if (response) return response;
  if (input.media && !member.isStaff) {
    return errorResponse(403, "Only church leaders can change videos and voice notes");
  }

  const { groupId, eventAt, media, ...changes } = input;
  const supabase = await createClient();
  const announcements = supabase.from("announcements");
  const row = { ...changes, group_id: groupId, event_at: eventAt }; // undefined means "leave as is"
  const hasChanges = Object.values(row).some((value) => value !== undefined);
  // The database can't do an empty update, so when only the media changes, just look the post up.
  const { data, error } = await (hasChanges
    ? announcements.update(row).eq("id", id).select("id, status").maybeSingle()
    : announcements.select("id, status").eq("id", id).maybeSingle());
  if (error) return databaseError(error);
  if (!data) return notFound();

  if (media) {
    const mediaError = await replaceMedia(supabase, id, media);
    if (mediaError) return databaseError(mediaError);
  }
  return Response.json({ announcement: data });
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return notFound();
  if (!(await getCurrentMember())) return errorResponse(401, "Please log in first");

  const supabase = await createClient();
  const { data: media, error: mediaError } = await supabase
    .from("announcement_media")
    .select("storage_path")
    .eq("announcement_id", id);
  if (mediaError) return databaseError(mediaError);

  const { data, error } = await supabase.from("announcements").delete().eq("id", id).select("id").maybeSingle();
  if (error) return databaseError(error);
  if (!data) return notFound();

  await deleteFiles(supabase, media);
  return new Response(null, { status: 204 });
}
