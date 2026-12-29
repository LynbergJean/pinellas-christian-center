import { useTranslations } from "next-intl";
import { churchInfo } from "@/lib/church";
import { CopyButton } from "./copy-button";
import { InfoComingSoon } from "./info-coming-soon";

/** How to give with Zelle, step by step. */
export function Giving() {
  const t = useTranslations("giving");
  const { zelle } = churchInfo;

  return (
    <section aria-labelledby="giving" className="mt-10 rounded-lg bg-brand-soft p-4 sm:p-6">
      <h2 id="giving" className="mb-3 text-2xl font-bold">
        {t("title")}
      </h2>
      {zelle ? (
        <>
          <p>{t("sendTo")}</p>
          <p className="text-xl font-bold wrap-anywhere">{zelle.sendTo}</p>
          <CopyButton text={zelle.sendTo} />
          <ol className="mt-6 list-decimal space-y-3 pl-6">
            <li>{t("openBank")}</li>
            <li>{t("enter", { sendTo: zelle.sendTo })}</li>
            <li>{t("checkName", { accountName: zelle.accountName })}</li>
            <li>{t("send")}</li>
          </ol>
        </>
      ) : (
        <InfoComingSoon>{t("soon")}</InfoComingSoon>
      )}
    </section>
  );
}
