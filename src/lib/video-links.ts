import { normalizeInstagramUrl } from "@/lib/media";

/** Where a video is. "other" is any website whose videos we can't play here, so we link to it. */
export type VideoSource = { site: "youtube"; id: string } | { site: "facebook" | "instagram" | "other"; url: string };

const YOUTUBE = ["youtu.be", "youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com"];
const FACEBOOK = ["facebook.com", "m.facebook.com", "web.facebook.com", "fb.watch"];

const hostOf = (url: URL) => url.hostname.replace(/^www\./, "");

function youtubeId(url: URL) {
  const id =
    hostOf(url) === "youtu.be"
      ? url.pathname.split("/")[1]
      : url.pathname === "/watch"
        ? url.searchParams.get("v")
        : url.pathname.match(/^\/(?:live|shorts|embed|v)\/([^/]+)/)?.[1];
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

/** The standard address of a Facebook video, which is the kind Facebook's player takes. */
function facebookVideoUrl(url: URL) {
  const reel = url.pathname.match(/^\/reel\/(\d+)/)?.[1];
  if (reel) return `https://www.facebook.com/reel/${reel}`;
  const id = /^\/(watch|video\.php)/.test(url.pathname)
    ? url.searchParams.get("v")
    : url.pathname.match(/^\/[^/]+\/videos\/(?:[^/]+\/)?(\d+)\/?$/)?.[1];
  return id && /^\d+$/.test(id) ? `https://www.facebook.com/video.php?v=${id}` : null;
}

/** Works out where a pasted link goes. Null if it isn't a link, or is a YouTube link to something other than one video. */
export function readVideoLink(input: string): VideoSource | null {
  let url: URL;
  try {
    // People sometimes copy a link without the https:// in front.
    url = new URL(input.trim().replace(/^(?!https?:\/\/)/i, "https://"));
  } catch {
    return null;
  }
  if (!url.hostname.includes(".") || url.username || url.password) return null;
  url.protocol = "https:";

  if (YOUTUBE.includes(hostOf(url))) {
    const id = youtubeId(url);
    return id ? { site: "youtube", id } : null;
  }
  const facebook = FACEBOOK.includes(hostOf(url)) && facebookVideoUrl(url);
  if (facebook) return { site: "facebook", url: facebook };
  const instagram = normalizeInstagramUrl(url.href);
  if (instagram) return { site: "instagram", url: instagram };
  return { site: "other", url: url.href };
}

/**
 * True for the short links that Facebook's Share button copies. They don't say
 * which video it is, so the server has to follow them to find out.
 */
export function isFacebookShareLink(link: string) {
  const url = new URL(link);
  return hostOf(url) === "fb.watch" || (FACEBOOK.includes(hostOf(url)) && url.pathname.startsWith("/share/"));
}

/** The address people open to watch the video where it was posted. */
export const videoUrl = (source: VideoSource) =>
  source.site === "youtube" ? `https://www.youtube.com/watch?v=${source.id}` : source.url;

/** The name people know the website by, such as "Facebook" or "vimeo.com". */
export function siteName(source: VideoSource) {
  if (source.site === "youtube") return "YouTube";
  const host = hostOf(new URL(source.url));
  if (FACEBOOK.includes(host)) return "Facebook";
  return host === "instagram.com" ? "Instagram" : host;
}

/** The video's columns in the database. */
export const videoColumns = (source: VideoSource): { youtube_id: string | null; link: string | null } =>
  source.site === "youtube" ? { youtube_id: source.id, link: null } : { youtube_id: null, link: source.url };

export function sourceOf(row: { youtube_id: string | null; link: string | null }): VideoSource | null {
  return row.youtube_id ? { site: "youtube", id: row.youtube_id } : readVideoLink(row.link ?? "");
}
