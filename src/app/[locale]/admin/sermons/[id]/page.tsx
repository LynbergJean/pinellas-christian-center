import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { z } from "zod";
import { LeadersOnly } from "@/components/leaders-only";
import { SermonEditor } from "@/components/sermons/sermon-editor";
import { getSermon } from "@/lib/sermons";
import { youtubeUrl } from "@/lib/youtube";

// The menu highlights the current tab, which it can't know ahead of time for an
// address with an id in it. This lets the page wait for the server instead.
export const instant = false;

type Props = PageProps<"/[locale]/admin/sermons/[id]">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("sermonEditor");
  return { title: t("editTitle"), robots: { index: false } };
}

export default function EditSermonPage({ params }: Props) {
  const t = useTranslations("sermonEditor");
  return (
    <>
      <h1 className="mb-8 text-4xl leading-tight font-semibold sm:text-5xl">{t("editTitle")}</h1>
      <LeadersOnly>
        <LoadedEditor params={params} />
      </LeadersOnly>
    </>
  );
}

async function LoadedEditor({ params }: { params: Props["params"] }) {
  const { id } = await params;
  const sermon = z.uuid().safeParse(id).success ? await getSermon(id) : null;
  if (!sermon) notFound();

  const start = { link: youtubeUrl(sermon.youtube_id), title: sermon.title, date: sermon.preached_on };
  return <SermonEditor id={id} start={start} />;
}
