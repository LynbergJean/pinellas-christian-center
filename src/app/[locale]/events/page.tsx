import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/coming-soon";
import { isHidden } from "@/components/menu-list";
import { photos } from "@/lib/photos";

export async function generateMetadata(): Promise<Metadata> {
  if (isHidden("/events")) return {};
  const t = await getTranslations("nav");
  return { title: t("events") };
}

export default async function EventsPage() {
  if (isHidden("/events")) notFound();
  const t = await getTranslations("nav");
  return <ComingSoon title={t("events")} photo={photos.events} />;
}
