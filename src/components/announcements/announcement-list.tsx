import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { listAnnouncements } from "@/lib/announcements";
import { AnnouncementCard } from "./announcement-card";
import { secondaryButton } from "./button-styles";

/** Published announcements, newest first. Put it inside <Suspense>. */
export async function AnnouncementList() {
  const { announcements } = await load();
  if (!announcements?.length) return <NoAnnouncements isError={!announcements} />;
  return (
    <ul className="divide-y divide-line">
      {announcements.map((announcement) => (
        <li key={announcement.id} className="py-8 first:pt-0">
          <AnnouncementCard announcement={announcement} heading="h2" />
        </li>
      ))}
    </ul>
  );
}

const ON_HOME_PAGE = 3;

/** The newest announcement in a big panel, the next two beside it, and a link to the rest. */
export async function NewestAnnouncements() {
  const t = await getTranslations("announcements");
  // Ask for one extra to find out whether there are more.
  const { announcements } = await load(ON_HOME_PAGE + 1);
  if (!announcements?.length) return <NoAnnouncements isError={!announcements} />;
  const [newest, ...others] = announcements.slice(0, ON_HOME_PAGE);

  return (
    <>
      <div className={others.length > 0 ? "grid gap-8 lg:grid-cols-[3fr_2fr] lg:gap-12" : ""}>
        <AnnouncementCard announcement={newest} heading="h3" featured />
        {others.length > 0 && (
          <ul className="divide-y divide-line">
            {others.map((announcement) => (
              <li key={announcement.id} className="py-6 first:pt-0 last:pb-0 lg:first:pt-6">
                <AnnouncementCard announcement={announcement} heading="h3" />
              </li>
            ))}
          </ul>
        )}
      </div>
      {announcements.length > ON_HOME_PAGE && (
        <Link href="/announcements" className={`${secondaryButton} mt-8 w-full sm:w-auto`}>
          {t("seeAll")}
        </Link>
      )}
    </>
  );
}

async function load(limit?: number) {
  const result = await listAnnouncements({ status: "published" }, limit);
  // Show a message instead of crashing, so the rest of the page still works.
  if (result.error) console.error("Could not load announcements", result.error);
  return result;
}

async function NoAnnouncements({ isError }: { isError: boolean }) {
  const t = await getTranslations("announcements");
  return <p className="text-xl">{t(isError ? "error" : "empty")}</p>;
}
