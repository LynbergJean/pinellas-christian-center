import { useLocale, useTranslations } from "next-intl";
import { churchInfo, directionsUrl, phoneUrl } from "@/lib/church";
import { inkButton } from "./announcements/button-styles";
import { Icon } from "./icon";

/** Service times, address with directions, and phone number. */
export function VisitUs() {
  const t = useTranslations("home");
  const days = useTranslations("days");
  const locale = useLocale();
  const { address, phone, serviceTimes } = churchInfo;
  const hasNothingYet = !address && !phone && serviceTimes.length === 0;

  return (
    <section id="visit" aria-labelledby="visit-title" className="band scroll-mt-0 bg-sun py-12 sm:py-16">
      <h2 id="visit-title" className="text-4xl leading-tight font-bold sm:text-5xl">
        {t("visit")}
      </h2>
      {hasNothingYet ? (
        <p className="mt-4 max-w-prose text-xl">{t("visitSoon")}</p>
      ) : (
        <div className="mt-8 grid gap-10 md:grid-cols-[3fr_2fr] md:gap-16">
          <section aria-labelledby="service-times">
            <h3 id="service-times" className="text-xl font-bold">
              {t("serviceTimes")}
            </h3>
            {serviceTimes.length > 0 ? (
              <ul className="mt-2 divide-y-2 divide-ink/15">
                {serviceTimes.map(({ day, time, name }) => (
                  <li key={`${day} ${time}`} className="flex flex-wrap items-baseline justify-between gap-x-6 py-4">
                    <div>
                      <p className="font-display text-3xl leading-tight font-bold">{days(day)}</p>
                      <p className="text-lg">{name[locale]}</p>
                    </div>
                    <p className="font-display text-3xl leading-tight font-bold">{time}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-lg">{t("serviceTimesSoon")}</p>
            )}
          </section>

          <div className="space-y-8">
            <section aria-labelledby="address">
              <h3 id="address" className="text-xl font-bold">
                {t("address")}
              </h3>
              <p className="mt-2 text-lg">{address ?? t("addressSoon")}</p>
              {address && (
                <a href={directionsUrl(address)} className={`${inkButton} mt-4 w-full sm:w-auto`}>
                  <Icon name="pin" />
                  {t("directions")}
                </a>
              )}
            </section>
            <section aria-labelledby="phone">
              <h3 id="phone" className="text-xl font-bold">
                {t("phone")}
              </h3>
              {phone ? (
                <a href={phoneUrl(phone)} className={`${inkButton} mt-3 w-full sm:w-auto`}>
                  <Icon name="phone" />
                  {t("call", { phone })}
                </a>
              ) : (
                <p className="mt-2 text-lg">{t("phoneSoon")}</p>
              )}
            </section>
          </div>
        </div>
      )}
    </section>
  );
}
