import { useLocale, useTranslations } from "next-intl";
import { textFor } from "@/lib/announcement-text";
import type { Announcement } from "@/lib/announcements";
import { formatDate } from "@/lib/format-date";
import { MediaPlayer } from "./media-player";

/** One announcement, in the reader's language when the pastor wrote it in that language. */
export function AnnouncementCard({
  announcement,
  heading: Heading,
}: {
  announcement: Announcement;
  heading: "h2" | "h3";
}) {
  const t = useTranslations("announcements");
  const locale = useLocale();
  const text = textFor(announcement, locale);

  return (
    <article className="rounded-lg border-2 border-line p-4 sm:p-6">
      <p>{formatDate(announcement.created_at, locale)}</p>
      <div lang={text.language}>
        <Heading className="mt-1 text-2xl leading-tight font-bold wrap-anywhere">{text.title}</Heading>
        {text.body && <p className="mt-3 text-lg whitespace-pre-line wrap-anywhere">{text.body}</p>}
      </div>
      {text.language !== locale && <p className="mt-3 italic">{t(`onlyIn.${text.language}`)}</p>}
      {announcement.media.map(({ id, kind, url }) => (
        <div key={id} className="mt-4">
          {url && <MediaPlayer kind={kind} url={url} />}
        </div>
      ))}
    </article>
  );
}
