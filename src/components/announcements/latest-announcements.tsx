import { useTranslations } from "next-intl";
import { Suspense, useId } from "react";
import { AnnouncementList } from "./announcement-list";

/** The home page's announcements section. */
export function LatestAnnouncements() {
  const t = useTranslations("announcements");
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="mt-8">
      <h2 id={titleId} className="text-3xl font-bold">
        {t("title")}
      </h2>
      <Suspense fallback={<p className="mt-4">{t("loading")}</p>}>
        <AnnouncementList heading="h3" limit={3} />
      </Suspense>
    </section>
  );
}
