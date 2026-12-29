import { useLocale, useTranslations } from "next-intl";
import { textFor } from "@/lib/announcement-text";
import type { Announcement } from "@/lib/announcements";
import { formatDate } from "@/lib/format-date";
import { MediaPlayer } from "./media-player";

/**
 * One announcement, in the reader's language when the pastor wrote it in that
 * language. "featured" gives it a colored panel and bigger words.
 */
export function AnnouncementCard({
  announcement,
  heading: Heading,
  featured = false,
}: {
  announcement: Announcement;
  heading: "h2" | "h3";
  featured?: boolean;
}) {
  const t = useTranslations("announcements");
  const locale = useLocale();
  const text = textFor(announcement, locale);

  return (
    <article className={featured ? "card h-full bg-linear-150 from-guava-soft to-white to-70% p-6 sm:p-9" : "card h-full p-6 sm:p-8"}>
      <p className={featured ? "font-semibold text-guava-deep" : "text-ink-soft"}>
        {formatDate(announcement.created_at, locale)}
      </p>
      <div lang={text.language}>
        <Heading
          className={`mt-1 leading-tight font-semibold wrap-anywhere ${featured ? "text-3xl sm:text-4xl" : "text-2xl"}`}
        >
          {text.title}
        </Heading>
        {text.body && (
          <p className={`max-w-prose whitespace-pre-line wrap-anywhere ${featured ? "mt-4 text-xl" : "mt-2 text-lg"}`}>
            {text.body}
          </p>
        )}
      </div>
      {text.language !== locale && <p className="mt-3 text-ink-soft">{t(`onlyIn.${text.language}`)}</p>}
      {announcement.media.map(({ id, kind, url }) => (
        <div key={id} className="mt-5 max-w-2xl">
          {url && <MediaPlayer kind={kind} url={url} />}
        </div>
      ))}
    </article>
  );
}
