import { useTranslations } from "next-intl";
import { Suspense, useId } from "react";
import { NewestAnnouncements } from "./announcement-list";

/** The home page's announcements section. */
export function LatestAnnouncements() {
  const t = useTranslations("announcements");
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="py-12 sm:py-16">
      <h2 id={titleId} className="mb-6 text-4xl leading-tight font-semibold sm:mb-8 sm:text-5xl">
        {t("title")}
      </h2>
      <Suspense fallback={<p className="text-xl">{t("loading")}</p>}>
        <NewestAnnouncements />
      </Suspense>
    </section>
  );
}
