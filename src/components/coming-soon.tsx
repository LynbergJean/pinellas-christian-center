import { useTranslations } from "next-intl";

/** Holds a page's place in the menu until the real page is built. */
export function ComingSoon({ title }: { title: string }) {
  const t = useTranslations();
  return (
    <>
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-4">{t("comingSoon")}</p>
    </>
  );
}
