export const MEDIA_BUCKET = "announcement-media";
export const MAX_FILE_BYTES = 50 * 1024 * 1024; // the Supabase free plan's limit

type FileType = { kind: "audio" | "video"; mimeType: string };

const FILE_TYPES: Record<string, FileType> = {
  // WhatsApp voice notes are Opus audio in an Ogg file.
  opus: { kind: "audio", mimeType: "audio/ogg" },
  ogg: { kind: "audio", mimeType: "audio/ogg" },
  mp3: { kind: "audio", mimeType: "audio/mpeg" },
  m4a: { kind: "audio", mimeType: "audio/mp4" },
  aac: { kind: "audio", mimeType: "audio/aac" },
  mp4: { kind: "video", mimeType: "video/mp4" },
  mov: { kind: "video", mimeType: "video/quicktime" },
  webm: { kind: "video", mimeType: "video/webm" },
};

/**
 * Works out a file's type from its name. Phones often report the wrong type,
 * or none at all, for .opus files, so we don't rely on what the browser says.
 */
export function fileTypeFromName(name: string): (FileType & { extension: string }) | null {
  const extension = name.split(".").pop()?.toLowerCase() ?? "";
  return Object.hasOwn(FILE_TYPES, extension) ? { ...FILE_TYPES[extension], extension } : null;
}

/**
 * Turns a pasted Instagram link into its standard form, or returns null if it
 * isn't a link to a post or reel. Drops tracking codes such as ?igsh=...
 */
export function normalizeInstagramUrl(input: string): string | null {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (!["instagram.com", "www.instagram.com", "m.instagram.com"].includes(url.hostname)) return null;

  // Matches /p/CODE, /reel/CODE, /reels/CODE and /tv/CODE, with or without a username in front.
  const match = url.pathname.match(/^\/(?:(?!share\/)[\w.]+\/)?(p|reels?|tv)\/([\w-]+)\/?$/);
  if (!match) return null;
  const type = match[1].startsWith("reel") ? "reel" : "p";
  return `https://www.instagram.com/${type}/${match[2]}/`;
}

/** A voice note or video in Storage, or a link to an Instagram post. */
export type MediaInput =
  | { kind: "audio" | "video"; storagePath: string }
  | { kind: "instagram"; url: string };

/** Turns one item of the API's `media` list into a database row. */
export function mediaRow(announcementId: string, item: MediaInput, position: number) {
  return {
    announcement_id: announcementId,
    kind: item.kind,
    storage_path: item.kind === "instagram" ? null : item.storagePath,
    instagram_url: item.kind === "instagram" ? item.url : null,
    position,
  };
}
