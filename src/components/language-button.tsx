"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { languageNames, routing } from "@/i18n/routing";

/** Shows the same page in another language, and remembers the choice. */
export function LanguageButton() {
  const t = useTranslations("layout");
  const current = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={t("language")}>
      <ul className="flex overflow-hidden rounded-lg border-2 border-brand">
        {routing.locales.map((locale) => (
          <li key={locale}>
            <Link
              href={pathname}
              locale={locale}
              lang={locale}
              hrefLang={locale}
              aria-current={locale === current ? "true" : undefined}
              className="flex min-h-12 items-center px-4 font-bold text-brand -outline-offset-4 hover:underline aria-[current=true]:bg-brand aria-[current=true]:text-white aria-[current=true]:outline-white"
            >
              {languageNames[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
