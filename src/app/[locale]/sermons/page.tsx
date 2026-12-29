import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { SermonList } from "@/components/sermons/sermon-list";
import { photos } from "@/lib/photos";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("sermons") };
}

export default function SermonsPage() {
  const t = useTranslations();
  return (
    <>
      <PageHeader title={t("nav.sermons")} photo={photos.sermons} />
      <Suspense fallback={<p className="text-xl">{t("sermons.loading")}</p>}>
        <SermonList />
      </Suspense>
    </>
  );
}
