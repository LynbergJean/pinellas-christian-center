import { useLocale, useTranslations } from "next-intl";
import { churchInfo, directionsUrl, phoneUrl } from "@/lib/church";
import { photos } from "@/lib/photos";
import { outlineOnBrandButton, sunButton } from "./announcements/button-styles";
import { BackgroundPhoto } from "./background-photo";
import { Icon } from "./icon";

/** Service times, address with directions, and phone number, on glass over a photo of the city. */
export function VisitUs() {
  const t = useTranslations("home");
  const days = useTranslations("days");
  const locale = useLocale();
  const { address, phone, serviceTimes } = churchInfo;

  return (
    <section
      id="visit"
      aria-labelledby="visit-title"
      className="band band-inset on-dark relative isolate pt-60 pb-4 text-white sm:pt-80 md:py-14"
    >
      <BackgroundPhoto photo={photos.visit} />
      <div className="glass-dark rounded-3xl p-6 sm:p-10 md:ml-auto md:w-[62%] lg:w-[56%]">
        <h2 id="visit-title" className="text-4xl leading-tight font-semibold sm:text-5xl">
          {t("visit")}
        </h2>

        <h3 className="mt-8 text-xl font-semibold">{t("serviceTimes")}</h3>
        {serviceTimes.length > 0 ? (
          <ul className="mt-1 divide-y divide-white/30">
            {serviceTimes.map(({ day, time, name }) => (
              <li key={`${day} ${time}`} className="flex flex-wrap items-baseline justify-between gap-x-6 py-4">
                <div>
                  <p className="font-display text-3xl leading-tight font-semibold">{days(day)}</p>
                  <p className="text-lg">{name[locale]}</p>
                </div>
                <p className="font-display text-3xl leading-tight font-semibold text-balance text-sun">{time}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-lg">{t("serviceTimesSoon")}</p>
        )}

        <h3 className="mt-8 text-xl font-semibold">{t("address")}</h3>
        <p className="mt-2 text-lg">{address ?? t("addressSoon")}</p>
        {!phone && <p className="mt-4 text-lg">{t("phoneSoon")}</p>}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {address && (
            <a href={directionsUrl(address)} className={sunButton}>
              <Icon name="pin" />
              {t("directions")}
            </a>
          )}
          {phone && (
            <a href={phoneUrl(phone)} className={outlineOnBrandButton}>
              <Icon name="phone" />
              <span>{t("call", { phone: phone.replaceAll("-", "\u2011") })}</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
