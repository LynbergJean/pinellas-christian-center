import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ComingSoon } from "@/components/coming-soon";
import { photos } from "@/lib/photos";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("connect") };
}

export default async function ConnectPage() {
  const t = await getTranslations("nav");
  return <ComingSoon title={t("connect")} photo={photos.connect} />;
}
