import { getLocale, getTranslations } from "next-intl/server";
import { Icon } from "@/components/icon";
import { Link } from "@/i18n/navigation";
import { textFor } from "@/lib/announcement-text";
import { listAnnouncements } from "@/lib/announcements";
import { formatDate } from "@/lib/format-date";
import { primaryButton, secondaryButton } from "./button-styles";
import { DeleteAnnouncement } from "./delete-announcement";

/** The pastor's list of announcements, with buttons to add, edit and delete. */
export async function AnnouncementManager() {
  const t = await getTranslations("announcementEditor");
  const tPublic = await getTranslations("announcements");
  const locale = await getLocale();
  const { announcements, error } = await listAnnouncements({ status: "published" });
  if (error) console.error("Could not load announcements", error);

  return (
    <>
      <Link href="/admin/announcements/new" className={`${primaryButton} w-full text-xl sm:w-auto sm:justify-self-start`}>
        <Icon name="plus" />
        {t("new")}
      </Link>
      {error && <p className="mt-8 text-xl">{tPublic("error")}</p>}
      {announcements?.length === 0 && <p className="mt-8 text-xl">{tPublic("empty")}</p>}
      <ul className="mt-8 divide-y divide-line border-t border-line">
        {announcements?.map((announcement) => {
          const text = textFor(announcement, locale);
          return (
            <li key={announcement.id} className="py-6 sm:flex sm:items-center sm:justify-between sm:gap-8">
              <div className="min-w-0">
                <p className="text-ink-soft">{formatDate(announcement.created_at, locale)}</p>
                <h2 lang={text.language} className="mt-1 text-2xl leading-tight font-bold wrap-anywhere">
                  {text.title}
                </h2>
              </div>
              <div className="mt-4 flex flex-wrap gap-3 sm:mt-0 sm:max-w-[60%] sm:shrink-0 sm:justify-end">
                <Link
                  href={`/admin/announcements/${announcement.id}`}
                  aria-label={`${t("edit")}: ${text.title}`}
                  className={secondaryButton}
                >
                  <Icon name="edit" />
                  {t("edit")}
                </Link>
                <DeleteAnnouncement id={announcement.id} title={text.title} />
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
