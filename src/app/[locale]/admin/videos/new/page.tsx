import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { io } from "next/cache";
import { LeadersOnly } from "@/components/leaders-only";
import { VideoEditor } from "@/components/videos/video-editor";
import { churchToday, weekOf } from "@/lib/calendar";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("videoEditor");
  return { title: t("new"), robots: { index: false } };
}

export default function NewVideoPage() {
  const t = useTranslations("videoEditor");
  return (
    <>
      <h1 className="mb-8 text-4xl leading-tight font-semibold sm:text-5xl">{t("new")}</h1>
      <LeadersOnly>
        <NewEditor />
      </LeadersOnly>
    </>
  );
}

async function NewEditor() {
  await io(); // so it's today's date, not the date the site was built
  // Most videos are from the last Sunday, so start with that date.
  return <VideoEditor start={{ link: "", title: "", date: weekOf(churchToday())[0] }} />;
}
