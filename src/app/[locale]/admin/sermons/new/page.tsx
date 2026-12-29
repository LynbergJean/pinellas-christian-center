import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { io } from "next/cache";
import { LeadersOnly } from "@/components/leaders-only";
import { SermonEditor } from "@/components/sermons/sermon-editor";
import { churchToday, weekOf } from "@/lib/calendar";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("sermonEditor");
  return { title: t("new"), robots: { index: false } };
}

export default function NewSermonPage() {
  const t = useTranslations("sermonEditor");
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
  // Most sermons are from the last Sunday, so start with that date.
  return <SermonEditor start={{ link: "", title: "", date: weekOf(churchToday())[0] }} />;
}
