import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CHURCH_NAME, churchInfo, directionsUrl, phoneUrl } from "@/lib/church";
import { photos } from "@/lib/photos";
import { outlineOnBrandButton, sunButton } from "./announcements/button-styles";
import { BackgroundPhoto } from "./background-photo";
import { Icon } from "./icon";

const factStyle = "flex min-h-14 items-center gap-3 py-2 text-lg font-semibold underline-offset-4 hover:underline";

/** The top of the home page: a welcome over a big photo, with the address and phone along the bottom. */
export function Hero() {
  const t = useTranslations("home");
  const { address, phone } = churchInfo;
  return (
    <section className="band band-top on-dark relative isolate flex min-h-[min(100svh,56rem)] flex-col overflow-hidden rounded-b-[2rem] pb-4 md:pb-6 bg-brand-dark text-white">
      <BackgroundPhoto photo={photos.hero} shade="wordsRight" isFirst className="bottom-auto h-[34rem] md:bottom-0 md:h-auto" />
      <div className="flex grow flex-col justify-end pt-[25rem] pb-8 md:ml-auto md:w-[48%] md:justify-center md:pt-32 md:pb-12">
        <h1 className="text-[clamp(2.5rem,5vw,4rem)] leading-none font-semibold">
          {t("welcome", { church: CHURCH_NAME })}
        </h1>
        <p className="mt-5 max-w-md text-xl leading-snug">{t("intro")}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link href="/announcements" className={sunButton}>
            {t("readAnnouncements")}
          </Link>
          <a href="#visit" className={outlineOnBrandButton}>
            {t("visit")}
          </a>
        </div>
      </div>
      {(address || phone) && (
        <ul className="glass-dark grid rounded-3xl px-5 py-1 md:flex md:gap-10 md:self-end md:rounded-full md:px-7">
          {address && (
            <li>
              <a href={directionsUrl(address)} className={factStyle}>
                <Icon name="pin" className="size-7 text-sun" />
                <span className="text-balance">{address}</span>
              </a>
            </li>
          )}
          {phone && (
            <li>
              <a href={phoneUrl(phone)} className={factStyle}>
                <Icon name="phone" className="size-7 text-sun" />
                <span className="whitespace-nowrap">{phone}</span>
              </a>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
