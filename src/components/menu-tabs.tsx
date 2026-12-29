"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { Icon } from "./icon";
import { menuTabs } from "./menu-list";

/** The menu: a row of links on computers, and a "Menu" button that opens a list on phones. */
export function MenuTabs() {
  const t = useTranslations();
  const pathname = usePathname();
  const listId = useId();
  // Remembers which page it was opened on, so going to another page closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const isOpen = openedOn === pathname;

  return (
    <nav
      aria-label={t("layout.menu")}
      onKeyDown={(event) => event.key === "Escape" && setOpenedOn(null)}
      className="contents"
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setOpenedOn(isOpen ? null : pathname)}
        className="flex min-h-12 shrink-0 cursor-pointer items-center gap-2 gloss rounded-full bg-brand px-4 sm:px-5 font-semibold text-white hover:bg-brand-dark xl:hidden"
      >
        <Icon name={isOpen ? "close" : "menu"} />
        {t("layout.menu")}
      </button>
      <ul
        id={listId}
        className={`${isOpen ? "block" : "hidden"} card absolute inset-x-0 top-full mt-2 p-3 xl:static xl:mt-0 xl:flex xl:gap-1 xl:bg-transparent xl:p-0 xl:shadow-none`}
      >
        {menuTabs.map(({ href, label }) => {
          const isCurrent = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                onClick={() => setOpenedOn(null)}
                className="flex min-h-14 items-center justify-between rounded-2xl px-4 text-xl font-semibold text-ink -outline-offset-4 hover:bg-brand-soft hover:text-brand aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand xl:min-h-12 xl:rounded-full xl:px-3.5 xl:text-base"
              >
                {t(`nav.${label}`)}
                {isCurrent && <Icon name="check" className="size-6 xl:hidden" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
