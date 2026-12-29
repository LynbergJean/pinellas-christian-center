import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AnnouncementManager } from "@/components/announcements/announcement-manager";
import { LeadersOnly } from "@/components/leaders-only";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("announcementEditor");
  return { title: t("manage"), robots: { index: false } };
}

export default function ManageAnnouncementsPage() {
  const t = useTranslations("announcementEditor");
  return (
    <>
      <h1 className="mb-8 text-4xl leading-tight font-semibold sm:text-5xl">{t("manage")}</h1>
      <LeadersOnly>
        <AnnouncementManager />
      </LeadersOnly>
    </>
  );
}
