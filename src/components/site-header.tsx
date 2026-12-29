import { Link } from "@/i18n/navigation";
import { CHURCH_NAME } from "@/lib/church";
import { LanguageButton } from "./language-button";
import { MenuTabs } from "./menu-tabs";

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4">
        <Link href="/" className="text-2xl leading-tight font-bold text-brand">
          {CHURCH_NAME}
        </Link>
        <LanguageButton />
      </div>
      <MenuTabs />
    </header>
  );
}
