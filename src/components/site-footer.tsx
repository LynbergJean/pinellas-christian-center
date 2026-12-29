import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CHURCH_NAME } from "@/lib/church";

export function SiteFooter() {
  const t = useTranslations("layout");
  return (
    <footer className="bg-brand text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 px-4 py-4">
        <p className="py-2 font-bold">{CHURCH_NAME}</p>
        {/* Asks people to log in if they haven't yet. */}
        <Link href="/admin" className="inline-flex min-h-12 items-center underline focus-visible:outline-white">
          {t("leadersLink")}
        </Link>
      </div>
    </footer>
  );
}
