import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CHURCH_NAME } from "@/lib/church";
import { outlineOnBrandButton, sunButton } from "./announcements/button-styles";
import { BlockWall } from "./block-wall";

/** The top of the home page: a welcome, and the two things most people come for. */
export function Hero() {
  const t = useTranslations("home");
  return (
    <section className="band band-top on-dark relative overflow-hidden bg-brand text-white">
      <BlockWall cols={9} rows={6} crossAt={4} className="-mx-4 block w-[calc(100%+2rem)] max-w-none md:hidden" />
      <div className="py-8 md:flex md:min-h-136 md:w-[54%] md:flex-col md:justify-center md:py-16 md:pr-8">
        <h1 className="text-[clamp(2.1rem,5.2vw,3.9rem)] leading-[1.05] font-extrabold tracking-tight">
          {t("welcome", { church: CHURCH_NAME })}
        </h1>
        <p className="mt-4 max-w-md text-xl leading-snug">{t("intro")}</p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link href="/announcements" className={sunButton}>
            {t("readAnnouncements")}
          </Link>
          <a href="#visit" className={outlineOnBrandButton}>
            {t("visit")}
          </a>
        </div>
      </div>
      <BlockWall
        cols={12}
        rows={6}
        crossAt={2}
        className="absolute inset-y-0 right-0 hidden h-full w-[44%] md:block"
      />
    </section>
  );
}
