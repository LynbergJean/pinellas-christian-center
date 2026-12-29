import { getLocale, getTranslations } from "next-intl/server";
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
      <Link href="/admin/announcements/new" className={`${primaryButton} w-full text-xl sm:w-auto`}>
        {t("new")}
      </Link>
      {error && <p className="mt-6">{tPublic("error")}</p>}
      {announcements?.length === 0 && <p className="mt-6">{tPublic("empty")}</p>}
      <ul className="mt-6 space-y-4">
        {announcements?.map((announcement) => {
          const text = textFor(announcement, locale);
          return (
            <li key={announcement.id} className="rounded-lg border-2 border-line p-4">
              <p>{formatDate(announcement.created_at, locale)}</p>
              <h2 lang={text.language} className="mt-1 text-xl font-bold wrap-anywhere">
                {text.title}
              </h2>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href={`/admin/announcements/${announcement.id}`}
                  aria-label={`${t("edit")}: ${text.title}`}
                  className={secondaryButton}
                >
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
