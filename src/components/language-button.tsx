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
      <ul className="-mx-3 flex flex-wrap">
        {routing.locales.map((locale) => (
          <li key={locale}>
            <Link
              href={pathname}
              locale={locale}
              lang={locale}
              hrefLang={locale}
              aria-current={locale === current ? "true" : undefined}
              className="flex min-h-12 items-center border-b-4 border-transparent px-3 pt-1 -outline-offset-4 hover:border-white/50 aria-[current=true]:border-sun aria-[current=true]:font-bold"
            >
              {languageNames[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
