"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

/**
 * The menu, in order. To add a tab, add a line here, its wording under "nav"
 * in each messages file, and a page in src/app/[locale]. To hide a tab,
 * delete its line.
 */
const tabs = [
  { href: "/", label: "home" },
  { href: "/sermons", label: "sermons" },
  { href: "/events", label: "events" },
  { href: "/staff", label: "staff" },
  { href: "/connect", label: "connect" },
] as const;

/** Every tab stays visible on phones, so nobody has to find a hidden menu. */
export function MenuTabs() {
  const t = useTranslations();
  const pathname = usePathname();

  return (
    <nav aria-label={t("layout.menu")} className="mx-auto max-w-5xl px-4 pb-4">
      <ul className="flex flex-wrap gap-2">
        {tabs.map(({ href, label }) => {
          const isCurrent = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
          return (
            <li key={href} className="grow sm:grow-0">
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className="flex min-h-12 items-center justify-center rounded-lg bg-brand-soft px-3 font-bold text-brand hover:underline sm:px-4 aria-[current=page]:bg-brand aria-[current=page]:text-white"
              >
                {t(`nav.${label}`)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
