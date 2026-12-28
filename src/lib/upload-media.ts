import { fileTypeFromName, MAX_FILE_BYTES, MEDIA_BUCKET } from "@/lib/media";
import { createClient } from "@/lib/supabase/client";

/**
 * Uploads a voice note or video from the browser straight to Supabase Storage.
 * Put the result in the `media` list when you POST to /api/announcements.
 *
 * It doesn't go through our own API because Vercel limits request sizes to
 * a few MB. Only leaders and admins are allowed to upload.
 */
export async function uploadMedia(file: File) {
  const type = fileTypeFromName(file.name);
  if (!type) throw new Error("Please choose a video or a voice note.");
  if (file.size > MAX_FILE_BYTES) throw new Error("That file is too big. The limit is 50 MB.");

  const storagePath = `${crypto.randomUUID()}.${type.extension}`;
  // Supabase uses the type on the File itself, so make a copy with the right one.
  const typedFile = new File([file], storagePath, { type: type.mimeType });
  const { error } = await createClient().storage.from(MEDIA_BUCKET).upload(storagePath, typedFile);
  if (error) throw new Error("The upload didn't work. Please try again.", { cause: error });

  return { kind: type.kind, storagePath };
}
