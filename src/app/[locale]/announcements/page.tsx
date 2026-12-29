import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AnnouncementList } from "@/components/announcements/announcement-list";
import { PageHeader } from "@/components/page-header";
import { photos } from "@/lib/photos";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("announcements");
  return { title: t("title") };
}

export default function AnnouncementsPage() {
  const t = useTranslations("announcements");
  return (
    <>
      <PageHeader title={t("title")} photo={photos.giving} />
      <Suspense fallback={<p className="text-xl">{t("loading")}</p>}>
        <AnnouncementList />
      </Suspense>
    </>
  );
}
