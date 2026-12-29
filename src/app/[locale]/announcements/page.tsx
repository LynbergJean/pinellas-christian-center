import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AnnouncementList } from "@/components/announcements/announcement-list";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("announcements");
  return { title: t("title") };
}

export default function AnnouncementsPage() {
  const t = useTranslations("announcements");
  return (
    <>
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <Suspense fallback={<p className="mt-4">{t("loading")}</p>}>
        <AnnouncementList heading="h2" />
      </Suspense>
    </>
  );
}
