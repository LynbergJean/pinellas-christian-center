import { useTranslations } from "next-intl";
import { primaryButton } from "@/components/announcements/button-styles";
import { PageHeader } from "@/components/page-header";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <>
      <PageHeader title={t("title")} />
      <p>
        <Link href="/" className={`${primaryButton} w-full sm:w-auto`}>
          {t("backHome")}
        </Link>
      </p>
    </>
  );
}
