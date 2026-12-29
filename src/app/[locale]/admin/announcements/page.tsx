import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AnnouncementManager } from "@/components/announcements/announcement-manager";
import { LeadersOnly } from "@/components/announcements/leaders-only";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("announcementEditor");
  return { title: t("manage"), robots: { index: false } };
}

export default function ManageAnnouncementsPage() {
  const t = useTranslations("announcementEditor");
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">{t("manage")}</h1>
      <LeadersOnly>
        <AnnouncementManager />
      </LeadersOnly>
    </>
  );
}
