import { Link } from "@/i18n/navigation";
import { CHURCH_NAME } from "@/lib/church";
import { LanguageButton } from "./language-button";
import { MenuTabs } from "./menu-tabs";

/**
 * A glass bar that floats over the top of the page and stays in view. If its
 * height changes, change --header-space in globals.css too.
 */
export function SiteHeader() {
  return (
    <header className="contents">
      <div className="relative z-30 flex h-15 items-end justify-end px-3 xl:hidden">
        <LanguageButton className="glass" />
      </div>
      <div className="glass sticky top-3 z-40 mx-3 mt-2 flex h-16 items-center justify-between gap-2 rounded-full pr-2 pl-4 sm:pl-5 xl:mx-auto xl:mt-3 xl:w-[min(66rem,calc(100%-1.5rem))] xl:pl-7">
        <Link
          href="/"
          className="flex min-h-12 min-w-0 items-center font-display text-[clamp(0.875rem,4.6vw,1.25rem)] leading-tight font-semibold text-brand"
        >
          {CHURCH_NAME}
        </Link>
        <div className="flex shrink-0 items-center gap-3">
          <MenuTabs />
          <LanguageButton className="hidden bg-ink/6 xl:block" />
        </div>
      </div>
    </header>
  );
}
