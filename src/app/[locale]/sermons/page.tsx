import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ComingSoon } from "@/components/coming-soon";
import { photos } from "@/lib/photos";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("sermons") };
}

export default async function SermonsPage() {
  const t = await getTranslations("nav");
  return <ComingSoon title={t("sermons")} photo={photos.sermons} />;
}
