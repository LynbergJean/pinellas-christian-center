import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AnnouncementEditor } from "@/components/announcements/announcement-editor";
import { LeadersOnly } from "@/components/leaders-only";
import { textsByLanguage } from "@/lib/announcement-text";
import { getAnnouncement } from "@/lib/announcements";

// The menu highlights the current tab, which it can't know ahead of time for an
// address with an id in it. This lets the page wait for the server instead.
export const instant = false;

type Props = PageProps<"/[locale]/admin/announcements/[id]">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("announcementEditor");
  return { title: t("editTitle"), robots: { index: false } };
}

export default function EditAnnouncementPage({ params }: Props) {
  const t = useTranslations("announcementEditor");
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
  const announcement = z.uuid().safeParse(id).success ? await getAnnouncement(id) : null;
  if (!announcement) notFound();

  const media = announcement.media.flatMap(({ kind, storagePath, url }) => {
    if (!url) return [];
    if (kind === "instagram") return { input: { kind, url }, url };
    return storagePath ? { input: { kind, storagePath }, url } : [];
  });
  return <AnnouncementEditor announcement={{ id, texts: textsByLanguage(announcement).texts, media }} />;
}
