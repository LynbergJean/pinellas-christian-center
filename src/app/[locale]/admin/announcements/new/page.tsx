import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AnnouncementEditor } from "@/components/announcements/announcement-editor";
import { LeadersOnly } from "@/components/leaders-only";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("announcementEditor");
  return { title: t("new"), robots: { index: false } };
}

export default function NewAnnouncementPage() {
  const t = useTranslations("announcementEditor");
  return (
    <>
      <h1 className="mb-8 text-4xl leading-tight font-semibold sm:text-5xl">{t("new")}</h1>
      <LeadersOnly>
        <AnnouncementEditor />
      </LeadersOnly>
    </>
  );
}
