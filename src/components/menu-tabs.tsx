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
        className="flex min-h-12 shrink-0 cursor-pointer items-center gap-2 rounded-lg border-2 border-brand px-3 font-bold text-brand hover:bg-brand-soft lg:hidden"
      >
        <Icon name={isOpen ? "close" : "menu"} />
        {t("layout.menu")}
      </button>
      <ul
        id={listId}
        className={`${isOpen ? "block" : "hidden"} mt-3 w-full divide-y divide-line border-t border-line lg:mt-0 lg:-mr-3 lg:flex lg:w-auto lg:gap-1 lg:divide-y-0 lg:border-0`}
      >
        {menuTabs.map(({ href, label }) => {
          const isCurrent = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                onClick={() => setOpenedOn(null)}
                className="flex min-h-14 items-center justify-between px-1 text-xl font-bold text-ink -outline-offset-4 hover:text-brand aria-[current=page]:text-brand lg:min-h-12 lg:rounded-lg lg:px-3 lg:text-base lg:hover:bg-brand-soft lg:aria-[current=page]:bg-brand-soft"
              >
                {t(`nav.${label}`)}
                {isCurrent && <Icon name="check" className="size-6 lg:hidden" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
