import { getLocale, getTranslations } from "next-intl/server";
import { formatDay } from "@/lib/format-date";
import { listVideos } from "@/lib/videos";
import { siteName, sourceOf, videoUrl } from "@/lib/video-links";
import { VideoPlayer } from "./video-player";

/** Every video, with the newest one biggest. */
export async function VideoList() {
  const t = await getTranslations("videos");
  const locale = await getLocale();
  const videos = await listVideos();
  if (!videos?.length) return <p className="text-xl">{t(videos ? "empty" : "error")}</p>;

  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
      {videos.map((video) => {
        const source = sourceOf(video);
        return (
          <li key={video.id} className="card group overflow-hidden md:first:col-span-2">
            {source && <VideoPlayer source={source} title={video.title} />}
            <div className="p-5 sm:p-8">
              <h2 className="text-2xl leading-tight font-semibold wrap-anywhere md:group-first:text-4xl">
                {video.title}
              </h2>
              <p className="mt-2 text-lg text-ink-soft">{formatDay(video.preached_on, locale, true)}</p>
              {/* Other websites already have a big link instead of a player. */}
              {source && source.site !== "other" && (
                <a
                  href={videoUrl(source)}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${t("watchOn", { site: siteName(source) })}: ${video.title}`}
                  className="mt-2 inline-flex min-h-12 items-center text-lg font-semibold text-brand underline"
                >
                  {t("watchOn", { site: siteName(source) })}
                </a>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
