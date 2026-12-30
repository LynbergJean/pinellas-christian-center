import { useTranslations } from "next-intl";
import { InstagramPost } from "@/components/announcements/instagram-post";
import { Icon } from "@/components/icon";
import { siteName, type VideoSource } from "@/lib/video-links";

const frameStyle = "aspect-video min-h-[200px] w-full bg-ink"; // YouTube asks for at least 200px

/** The video in its own website's player, or a big link if that website has none we can use. */
export function VideoPlayer({ source, title }: { source: VideoSource; title: string }) {
  const t = useTranslations("videos");
  const watchOn = t("watchOn", { site: siteName(source) });

  if (source.site === "instagram") {
    return (
      <div className="flex justify-center p-2">
        <InstagramPost url={source.url} label={watchOn} />
      </div>
    );
  }
  if (source.site === "other") {
    return (
      <a
        href={source.url}
        target="_blank"
        rel="noopener"
        aria-label={`${watchOn}: ${title}`}
        className={`${frameStyle} on-dark flex flex-col items-center justify-center gap-3 p-5 text-center text-xl font-semibold text-white underline`}
      >
        <Icon name="play" className="size-14 text-sun" />
        <span className="wrap-anywhere">{watchOn}</span>
      </a>
    );
  }
  return (
    <iframe
      src={
        source.site === "youtube"
          ? `https://www.youtube-nocookie.com/embed/${source.id}?rel=0`
          : `https://www.facebook.com/plugins/video.php?show_text=false&href=${encodeURIComponent(source.url)}`
      }
      title={title}
      loading="lazy"
      allow="encrypted-media; fullscreen; picture-in-picture; web-share"
      allowFullScreen
      // YouTube shows error 153 instead of the video if it can't see which site this is.
      referrerPolicy="strict-origin-when-cross-origin"
      className={frameStyle}
    />
  );
}
