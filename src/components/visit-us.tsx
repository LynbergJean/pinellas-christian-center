import { useLocale, useTranslations } from "next-intl";
import { churchInfo, directionsUrl, phoneUrl } from "@/lib/church";
import { photos } from "@/lib/photos";
import { outlineOnBrandButton, sunButton } from "./announcements/button-styles";
import { BackgroundPhoto } from "./background-photo";
import { Icon } from "./icon";

/** Service times, address with directions, and phone number, beside a photo of the city. */
export function VisitUs() {
  const t = useTranslations("home");
  const days = useTranslations("days");
  const locale = useLocale();
  const { address, phone, serviceTimes } = churchInfo;

  return (
    <section
      id="visit"
      aria-labelledby="visit-title"
      className="band on-dark relative isolate bg-brand pt-72 pb-12 text-white sm:pt-96 md:py-20"
    >
      <BackgroundPhoto
        photo={photos.visit}
        sizes="(min-width: 768px) 50vw, 100vw"
        className="bottom-auto h-60 sm:h-84 md:right-1/2 md:bottom-0 md:h-auto"
      />
      <div className="md:ml-[50%] md:min-h-104 md:pl-14">
        <h2 id="visit-title" className="text-4xl leading-tight font-bold sm:text-5xl">
          {t("visit")}
        </h2>

        <h3 className="mt-8 text-xl font-bold">{t("serviceTimes")}</h3>
        {serviceTimes.length > 0 ? (
          <ul className="mt-1 divide-y divide-white/30">
            {serviceTimes.map(({ day, time, name }) => (
              <li key={`${day} ${time}`} className="flex flex-wrap items-baseline justify-between gap-x-6 py-4">
                <div>
                  <p className="font-display text-3xl leading-tight font-bold">{days(day)}</p>
                  <p className="text-lg">{name[locale]}</p>
                </div>
                <p className="font-display text-3xl leading-tight font-bold text-sun">{time}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-lg">{t("serviceTimesSoon")}</p>
        )}

        <h3 className="mt-8 text-xl font-bold">{t("address")}</h3>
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
              {t("call", { phone })}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
