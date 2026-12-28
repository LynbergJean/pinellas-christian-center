import { z } from "zod";
import { databaseError, errorResponse, readBody } from "@/lib/api";
import { getCurrentMember } from "@/lib/current-member";
import { MEDIA_BUCKET } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";
import { updateAnnouncementSchema } from "@/lib/validation";

type Context = RouteContext<"/api/announcements/[id]">;

// The database hides rows people may not touch, so "not yours" and "doesn't
// exist" both come back as 404.
const notFound = () => errorResponse(404, "Announcement not found");

/** Edit an announcement, or approve one by sending { "status": "published" }. */
export async function PATCH(request: Request, { params }: Context) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return notFound();
  if (!(await getCurrentMember())) return errorResponse(401, "Please log in first");

  const { data: input, response } = await readBody(request, updateAnnouncementSchema);
  if (response) return response;

  const { groupId, eventAt, ...changes } = input;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("announcements")
    .update({ ...changes, group_id: groupId, event_at: eventAt }) // undefined means "leave as is"
    .eq("id", id)
    .select("id, status")
    .maybeSingle();
  if (error) return databaseError(error);
  if (!data) return notFound();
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

  const paths = media.flatMap((item) => item.storage_path ?? []);
  if (paths.length > 0) {
    const { error: storageError } = await supabase.storage.from(MEDIA_BUCKET).remove(paths);
    // The announcement is already gone, so a leftover file only wastes space.
    if (storageError) console.error("Could not delete files", paths, storageError);
  }
  return new Response(null, { status: 204 });
}
