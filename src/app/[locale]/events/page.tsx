import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ComingSoon } from "@/components/coming-soon";
import { photos } from "@/lib/photos";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("events") };
}

export default async function EventsPage() {
  const t = await getTranslations("nav");
  return <ComingSoon title={t("events")} photo={photos.events} />;
}
