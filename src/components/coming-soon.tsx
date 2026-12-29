import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { secondaryButton } from "./announcements/button-styles";
import { PageHeader } from "./page-header";

/** Holds a page's place in the menu until the real page is built. */
export function ComingSoon({ title }: { title: string }) {
  const t = useTranslations();
  return (
    <>
      <PageHeader title={title} />
      <p className="text-xl">{t("comingSoon")}</p>
      <p className="mt-6">
        <Link href="/announcements" className={`${secondaryButton} w-full sm:w-auto`}>
          {t("home.readAnnouncements")}
        </Link>
      </p>
    </>
  );
}
