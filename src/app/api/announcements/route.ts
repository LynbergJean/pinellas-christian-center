import type { NextRequest } from "next/server";
import { listAnnouncements } from "@/lib/announcements";
import { databaseError, errorResponse, readBody } from "@/lib/api";
import { getCurrentMember } from "@/lib/current-member";
import { createClient } from "@/lib/supabase/server";
import { createAnnouncementSchema, listAnnouncementsSchema } from "@/lib/validation";

/** GET /api/announcements?category=event&groupId=...&status=pending */
export async function GET(request: NextRequest) {
  const filters = listAnnouncementsSchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!filters.success) return errorResponse(400, filters.error.issues[0].message);

  const { announcements, error } = await listAnnouncements(filters.data);
  if (error) return databaseError(error);
  return Response.json({ announcements });
}

/** Leaders and admins publish right away. Members' posts wait for approval. */
export async function POST(request: Request) {
  const member = await getCurrentMember();
  if (!member) return errorResponse(401, "Please log in first");

  const { data: input, response } = await readBody(request, createAnnouncementSchema);
  if (response) return response;
  if (input.media.length > 0 && !member.isStaff) {
    return errorResponse(403, "Only church leaders can add videos and voice notes");
  }

  const supabase = await createClient();
  const { data: announcement, error } = await supabase
    .from("announcements")
    .insert({
      title: input.title,
      body: input.body,
      category: input.category,
      group_id: input.groupId,
      event_at: input.eventAt,
      status: member.isStaff ? "published" : "pending",
    })
    .select("id, status")
    .single();
  if (error) return databaseError(error);

  if (input.media.length > 0) {
    const { error: mediaError } = await supabase.from("announcement_media").insert(
      input.media.map((item, position) => ({
        announcement_id: announcement.id,
        kind: item.kind,
        storage_path: item.kind === "instagram" ? null : item.storagePath,
        instagram_url: item.kind === "instagram" ? item.url : null,
        position,
      })),
    );
    if (mediaError) {
      // Don't leave a half-finished announcement on the site.
      await supabase.from("announcements").delete().eq("id", announcement.id);
      return databaseError(mediaError);
    }
  }

  return Response.json({ announcement }, { status: 201 });
}
