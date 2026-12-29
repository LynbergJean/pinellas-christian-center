import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { secondaryButton } from "./announcements/button-styles";
import type { Photo } from "@/lib/photos";
import { PageHeader } from "./page-header";

/** Holds a page's place in the menu until the real page is built. */
export function ComingSoon({ title, photo }: { title: string; photo?: Photo }) {
  const t = useTranslations();
  return (
    <>
      <PageHeader title={title} photo={photo} />
      <p className="text-xl">{t("comingSoon")}</p>
      <p className="mt-6">
        <Link href="/announcements" className={`${secondaryButton} w-full sm:w-auto`}>
          {t("home.readAnnouncements")}
        </Link>
      </p>
    </>
  );
}
