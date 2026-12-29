const HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "www.youtube-nocookie.com"];

/**
 * Finds the video's id in a pasted YouTube link, or returns null if the link
 * isn't to one video. Drops extras such as ?si=... and the start time.
 */
export function youtubeId(input: string): string | null {
  // People sometimes copy a link without the https:// in front.
  const link = input.trim().replace(/^(?!https?:\/\/)/i, "https://");
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }

  let id: string | null | undefined;
  if (url.hostname === "youtu.be") {
    id = url.pathname.split("/")[1];
  } else if (HOSTS.includes(url.hostname)) {
    id =
      url.pathname === "/watch"
        ? url.searchParams.get("v")
        : url.pathname.match(/^\/(?:live|shorts|embed|v)\/([^/]+)/)?.[1];
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export const youtubeUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
