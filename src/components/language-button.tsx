"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { languageNames, routing } from "@/i18n/routing";

/** Shows the same page in another language, and remembers the choice. */
export function LanguageButton({ className = "" }: { className?: string }) {
  const t = useTranslations("layout");
  const current = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={t("language")} className={`rounded-full p-1 ${className}`}>
      <ul className="flex">
        {routing.locales.map((locale) => (
          <li key={locale}>
            <Link
              href={pathname}
              locale={locale}
              lang={locale}
              hrefLang={locale}
              aria-current={locale === current ? "true" : undefined}
              className="flex min-h-10 items-center rounded-full px-4 font-semibold text-ink hover:text-brand aria-[current=true]:bg-brand aria-[current=true]:text-white"
            >
              {languageNames[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
