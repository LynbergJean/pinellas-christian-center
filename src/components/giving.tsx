import { useTranslations } from "next-intl";
import { churchInfo } from "@/lib/church";
import { photos } from "@/lib/photos";
import { BackgroundPhoto } from "./background-photo";
import { CopyButton } from "./copy-button";

/** How to give with Zelle, step by step. */
export function Giving() {
  const t = useTranslations("giving");
  const { zelle } = churchInfo;
  const steps = zelle && [
    t("openBank"),
    t("enter", { sendTo: zelle.sendTo }),
    t("checkName", { accountName: zelle.accountName }),
    t("send"),
  ];

  return (
    <section
      aria-labelledby="giving"
      className="band band-inset on-dark relative isolate mt-3 pt-60 pb-4 text-white md:py-14"
    >
      <BackgroundPhoto photo={photos.giving} />
      <div className={`glass-dark rounded-3xl p-6 sm:p-10 ${zelle ? "" : "md:w-[62%] lg:w-[56%]"}`}>
      <h2 id="giving" className="text-4xl leading-tight font-semibold sm:text-5xl">
        {t("title")}
      </h2>
      {zelle && steps ? (
        <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-16">
          <div className="self-start rounded-2xl bg-white p-6 text-ink sm:p-8">
            <p className="text-lg">{t("sendTo")}</p>
            <p className="mt-1 text-2xl leading-snug font-semibold wrap-anywhere">{zelle.sendTo}</p>
            <CopyButton text={zelle.sendTo} />
          </div>
          <ol className="space-y-5">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-4 text-lg">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sun font-display text-xl font-semibold text-ink"
                >
                  {index + 1}
                </span>
                <span className="min-w-0 pt-1 wrap-anywhere">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <p className="mt-4 max-w-md text-xl">{t("soon")}</p>
      )}
      </div>
    </section>
  );
}
