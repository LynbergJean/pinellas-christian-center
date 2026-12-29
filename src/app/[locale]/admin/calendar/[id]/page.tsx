import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { z } from "zod";
import { EventEditor } from "@/components/calendar/event-editor";
import { LeadersOnly } from "@/components/leaders-only";
import { textsByLanguage } from "@/lib/announcement-text";
import { getEvent } from "@/lib/events";

// The menu highlights the current tab, which it can't know ahead of time for an
// address with an id in it. This lets the page wait for the server instead.
export const instant = false;

type Props = PageProps<"/[locale]/admin/calendar/[id]">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("calendarEditor");
  return { title: t("editTitle"), robots: { index: false } };
}

export default function EditEventPage({ params }: Props) {
  const t = useTranslations("calendarEditor");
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
  const event = z.uuid().safeParse(id).success ? await getEvent(id) : null;
  if (!event) notFound();

  const { weekday, event_date: date, start_time: start, end_time: end } = event;
  return <EventEditor event={{ id, texts: textsByLanguage(event).texts, weekday, date, start, end }} />;
}
