import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { CalendarManager } from "@/components/calendar/calendar-manager";
import { LeadersOnly } from "@/components/leaders-only";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("calendarEditor");
  return { title: t("manage"), robots: { index: false } };
}

export default function ManageCalendarPage() {
  const t = useTranslations("calendarEditor");
  return (
    <>
      <h1 className="mb-8 text-4xl leading-tight font-semibold sm:text-5xl">{t("manage")}</h1>
      <LeadersOnly>
        <CalendarManager />
      </LeadersOnly>
    </>
  );
}
