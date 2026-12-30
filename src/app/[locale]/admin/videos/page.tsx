import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { VideoManager } from "@/components/videos/video-manager";
import { LeadersOnly } from "@/components/leaders-only";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("videoEditor");
  return { title: t("manage"), robots: { index: false } };
}

export default function ManageVideosPage() {
  const t = useTranslations("videoEditor");
  return (
    <>
      <h1 className="mb-8 text-4xl leading-tight font-semibold sm:text-5xl">{t("manage")}</h1>
      <LeadersOnly>
        <VideoManager />
      </LeadersOnly>
    </>
  );
}
