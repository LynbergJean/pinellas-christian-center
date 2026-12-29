import { Link } from "@/i18n/navigation";
import { CHURCH_NAME } from "@/lib/church";
import { LanguageButton } from "./language-button";
import { MenuTabs } from "./menu-tabs";

export function SiteHeader() {
  return (
    <header>
      <div className="gutter on-dark flex justify-end bg-brand-dark text-white">
        <LanguageButton />
      </div>
      <div className="gutter flex flex-wrap items-center justify-between gap-x-4 bg-white py-3">
        <Link
          href="/"
          className="flex min-h-12 min-w-0 flex-1 basis-24 items-center font-display text-[clamp(1rem,5.2vw,1.25rem)] leading-tight font-bold text-brand sm:text-2xl"
        >
          {CHURCH_NAME}
        </Link>
        <MenuTabs />
      </div>
    </header>
  );
}
