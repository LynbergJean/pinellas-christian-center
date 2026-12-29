/** YouTube's own player. It loads when the reader scrolls near it. */
export function YoutubePlayer({ id, title }: { id: string; title: string }) {
  return (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
      title={title}
      loading="lazy"
      allow="encrypted-media; fullscreen; picture-in-picture; web-share"
      allowFullScreen
      // YouTube shows error 153 instead of the video if it can't see which site this is.
      referrerPolicy="strict-origin-when-cross-origin"
      className="aspect-video min-h-[200px] w-full bg-ink" // YouTube asks for at least 200px
    />
  );
}
