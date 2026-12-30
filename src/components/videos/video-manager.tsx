import { getLocale, getTranslations } from "next-intl/server";
import { primaryButton, secondaryButton } from "@/components/announcements/button-styles";
import { Icon } from "@/components/icon";
import { Link } from "@/i18n/navigation";
import { formatDay } from "@/lib/format-date";
import { listVideos } from "@/lib/videos";
import { DeleteVideo } from "./delete-video";

/** The pastor's list of videos, with buttons to add, edit and delete. */
export async function VideoManager() {
  const t = await getTranslations("videoEditor");
  const tPublic = await getTranslations("videos");
  const locale = await getLocale();
  const videos = await listVideos();

  return (
    <>
      <Link href="/admin/videos/new" className={`${primaryButton} w-full text-xl sm:w-auto sm:justify-self-start`}>
        <Icon name="plus" />
        {t("new")}
      </Link>
      {!videos?.length && <p className="mt-8 text-xl">{tPublic(videos ? "empty" : "error")}</p>}
      <ul className="mt-8 grid gap-4">
        {videos?.map(({ id, title, preached_on: date }) => (
          <li key={id} className="card p-6 sm:flex sm:items-center sm:justify-between sm:gap-8">
            <div className="min-w-0">
              <p className="text-lg text-ink-soft">{formatDay(date, locale, true)}</p>
              <h2 className="mt-1 text-2xl leading-tight font-semibold wrap-anywhere">{title}</h2>
            </div>
            <div className="mt-4 flex flex-wrap gap-3 sm:mt-0 sm:max-w-[60%] sm:shrink-0 sm:justify-end">
              <Link href={`/admin/videos/${id}`} aria-label={`${t("edit")}: ${title}`} className={secondaryButton}>
                <Icon name="edit" />
                {t("edit")}
              </Link>
              <DeleteVideo id={id} title={title} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
