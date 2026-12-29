import { useLocale, useTranslations } from "next-intl";
import { churchInfo, directionsUrl, phoneUrl } from "@/lib/church";
import { InfoComingSoon } from "./info-coming-soon";

const buttonStyle =
  "flex min-h-12 items-center justify-center rounded-lg bg-brand px-4 py-2 text-center font-bold text-white hover:underline sm:inline-flex";

/** Service times, address with directions, and phone number. */
export function VisitUs() {
  const t = useTranslations("home");
  const days = useTranslations("days");
  const locale = useLocale();
  const { address, phone, serviceTimes } = churchInfo;

  return (
    <div className="mt-8 grid gap-8 md:grid-cols-2">
      <section aria-labelledby="service-times">
        <h2 id="service-times" className="mb-3 text-2xl font-bold">
          {t("serviceTimes")}
        </h2>
        {serviceTimes.length > 0 ? (
          <ul className="divide-y divide-line border-y border-line">
            {serviceTimes.map(({ day, time, name }) => (
              <li key={`${day} ${time}`} className="py-3">
                <p className="text-xl font-bold">
                  {days(day)}, {time}
                </p>
                <p>{name[locale]}</p>
              </li>
            ))}
          </ul>
        ) : (
          <InfoComingSoon>{t("serviceTimesSoon")}</InfoComingSoon>
        )}
      </section>

      <div className="space-y-8">
        <section aria-labelledby="address">
          <h2 id="address" className="mb-3 text-2xl font-bold">
            {t("address")}
          </h2>
          {address ? (
            <>
              <p className="text-xl">{address}</p>
              <a href={directionsUrl(address)} className={`mt-4 ${buttonStyle}`}>
                {t("directions")}
              </a>
            </>
          ) : (
            <InfoComingSoon>{t("addressSoon")}</InfoComingSoon>
          )}
        </section>

        <section aria-labelledby="phone">
          <h2 id="phone" className="mb-3 text-2xl font-bold">
            {t("phone")}
          </h2>
          {phone ? (
            <a href={phoneUrl(phone)} className={buttonStyle}>
              {t("call", { phone })}
            </a>
          ) : (
            <InfoComingSoon>{t("phoneSoon")}</InfoComingSoon>
          )}
        </section>
      </div>
    </div>
  );
}
