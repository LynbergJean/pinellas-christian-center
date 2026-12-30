import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { VideoList } from "@/components/videos/video-list";
import { photos } from "@/lib/photos";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("videos") };
}

export default function VideosPage() {
  const t = useTranslations();
  return (
    <>
      <PageHeader title={t("nav.videos")} photo={photos.sermons} />
      <Suspense fallback={<p className="text-xl">{t("videos.loading")}</p>}>
        <VideoList />
      </Suspense>
    </>
  );
}
