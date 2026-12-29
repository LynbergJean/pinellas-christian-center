import { useTranslations } from "next-intl";
import { primaryButton } from "@/components/announcements/button-styles";
import { Link } from "@/i18n/navigation";

export function LinkExpired() {
  const t = useTranslations("auth");
  return (
    <div className="mt-6 max-w-md space-y-6">
      <p role="alert" className="text-lg">
        {t("errors.expired")}
      </p>
      <Link href="/forgot-password" className={`${primaryButton} w-full text-xl`}>
        {t("getNewLink")}
      </Link>
    </div>
  );
}
