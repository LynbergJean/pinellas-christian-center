import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { listAnnouncements } from "@/lib/announcements";
import { AnnouncementCard } from "./announcement-card";
import { secondaryButton } from "./button-styles";

/**
 * Published announcements, newest first. With `limit`, it shows only that many
 * and links to the rest. Put it inside <Suspense>.
 */
export async function AnnouncementList({ heading, limit }: { heading: "h2" | "h3"; limit?: number }) {
  const t = await getTranslations("announcements");
  // Ask for one extra to find out whether there are more.
  const { announcements, error } = await listAnnouncements({ status: "published" }, limit && limit + 1);
  if (error) {
    // Show a message instead of crashing, so the rest of the page still works.
    console.error("Could not load announcements", error);
    return <p className="mt-4">{t("error")}</p>;
  }
  if (announcements.length === 0) return <p className="mt-4">{t("empty")}</p>;

  return (
    <>
      <ul className="mt-4 space-y-4">
        {announcements.slice(0, limit).map((announcement) => (
          <li key={announcement.id}>
            <AnnouncementCard announcement={announcement} heading={heading} />
          </li>
        ))}
      </ul>
      {limit && announcements.length > limit && (
        <Link href="/announcements" className={`${secondaryButton} mt-4 w-full sm:w-auto`}>
          {t("seeAll")}
        </Link>
      )}
    </>
  );
}
