import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CHURCH_NAME, churchInfo, directionsUrl, phoneUrl } from "@/lib/church";
import { menuTabs } from "./menu-list";

const linkStyle = "inline-flex min-h-12 items-center underline-offset-4 hover:underline";

export function SiteFooter() {
  const t = useTranslations();
  const { address, phone } = churchInfo;
  return (
    <footer className="on-dark rounded-t-[2rem] bg-linear-to-b from-brand to-brand-dark text-white">
      <div className="gutter grid gap-x-12 gap-y-6 py-10 md:grid-cols-[1fr_auto]">
        <div>
          <p className="font-display text-2xl leading-tight font-semibold">{CHURCH_NAME}</p>
          {address && (
            <p className="mt-2">
              <a href={directionsUrl(address)} className={linkStyle}>
                {address}
              </a>
            </p>
          )}
          {phone && (
            <p>
              <a href={phoneUrl(phone)} className={linkStyle}>
                {phone}
              </a>
            </p>
          )}
        </div>
        <ul className="grid grid-cols-2 gap-x-6 md:gap-x-10 md:grid-flow-col md:grid-cols-none md:grid-rows-2">
          {menuTabs.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className={linkStyle}>
                {t(`nav.${label}`)}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/announcements" className={linkStyle}>
              {t("announcements.title")}
            </Link>
          </li>
        </ul>
        {/* Asks people to log in if they haven't yet. */}
        <p className="border-t border-white/25 pt-4 md:col-span-2">
          <Link href="/admin" className={linkStyle}>
            {t("layout.leadersLink")}
          </Link>
        </p>
      </div>
    </footer>
  );
}
