import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { z } from "zod";
import { LeadersOnly } from "@/components/leaders-only";
import { VideoEditor } from "@/components/videos/video-editor";
import { getVideo } from "@/lib/videos";
import { sourceOf, videoUrl } from "@/lib/video-links";

// The menu highlights the current tab, which it can't know ahead of time for an
// address with an id in it. This lets the page wait for the server instead.
export const instant = false;

type Props = PageProps<"/[locale]/admin/videos/[id]">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("videoEditor");
  return { title: t("editTitle"), robots: { index: false } };
}

export default function EditVideoPage({ params }: Props) {
  const t = useTranslations("videoEditor");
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
  const video = z.uuid().safeParse(id).success ? await getVideo(id) : null;
  if (!video) notFound();

  const source = sourceOf(video);
  const start = { link: source ? videoUrl(source) : "", title: video.title, date: video.preached_on };
  return <VideoEditor id={id} start={start} />;
}
