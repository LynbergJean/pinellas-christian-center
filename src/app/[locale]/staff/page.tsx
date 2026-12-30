import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/coming-soon";
import { isHidden } from "@/components/menu-list";
import { photos } from "@/lib/photos";

export async function generateMetadata(): Promise<Metadata> {
  if (isHidden("/staff")) return {};
  const t = await getTranslations("nav");
  return { title: t("staff") };
}

export default async function StaffPage() {
  if (isHidden("/staff")) notFound();
  const t = await getTranslations("nav");
  return <ComingSoon title={t("staff")} photo={photos.visit} />;
}
