import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AnnouncementEditor } from "@/components/announcements/announcement-editor";
import { LeadersOnly } from "@/components/announcements/leaders-only";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("announcementEditor");
  return { title: t("new"), robots: { index: false } };
}

export default function NewAnnouncementPage() {
  const t = useTranslations("announcementEditor");
  return (
    <>
      <h1 className="text-3xl font-bold">{t("new")}</h1>
      <LeadersOnly>
        <AnnouncementEditor />
      </LeadersOnly>
    </>
  );
}
