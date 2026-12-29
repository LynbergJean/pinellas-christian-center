import { getLocale, getTranslations } from "next-intl/server";
import { formatDay } from "@/lib/format-date";
import { listSermons } from "@/lib/sermons";
import { youtubeUrl } from "@/lib/youtube";
import { YoutubePlayer } from "./youtube-player";

/** Every sermon video, with the newest one biggest. */
export async function SermonList() {
  const t = await getTranslations("sermons");
  const locale = await getLocale();
  const sermons = await listSermons();
  if (!sermons?.length) return <p className="text-xl">{t(sermons ? "empty" : "error")}</p>;

  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
      {sermons.map((sermon) => (
        <li key={sermon.id} className="card group overflow-hidden md:first:col-span-2">
          <YoutubePlayer id={sermon.youtube_id} title={sermon.title} />
          <div className="p-5 sm:p-8">
            <h2 className="text-2xl leading-tight font-semibold wrap-anywhere md:group-first:text-4xl">{sermon.title}</h2>
            <p className="mt-2 text-lg text-ink-soft">{formatDay(sermon.preached_on, locale, true)}</p>
            <a
              href={youtubeUrl(sermon.youtube_id)}
              target="_blank"
              rel="noopener"
              aria-label={`${t("onYoutube")}: ${sermon.title}`}
              className="mt-2 inline-flex min-h-12 items-center text-lg font-semibold text-brand underline"
            >
              {t("onYoutube")}
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}
