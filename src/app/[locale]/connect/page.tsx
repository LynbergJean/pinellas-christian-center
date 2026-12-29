import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ConnectForm } from "@/components/connect-form";
import { PageHeader } from "@/components/page-header";
import { photos } from "@/lib/photos";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("connect") };
}

export default async function ConnectPage() {
  const nav = await getTranslations("nav");
  const t = await getTranslations("connect");
  return (
    <>
      <PageHeader title={nav("connect")} photo={photos.connect}>
        <p>{t("intro")}</p>
      </PageHeader>
      <ConnectForm />
    </>
  );
}