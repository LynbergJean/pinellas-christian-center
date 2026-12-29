import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { primaryButton } from "@/components/announcements/button-styles";
import { inputStyle, labelStyle } from "@/components/form-styles";
import { PageHeader } from "@/components/page-header";
import { photos } from "@/lib/photos";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("connect") };
}

export default async function ConnectPage() {
  const nav = await getTranslations("nav");
  const t = await getTranslations("connect");
  return (
    <>
      <PageHeader title={nav("connect")} photo={photos.connect}>
        <p>{t("intro")}</p>
      </PageHeader>
      <form className="max-w-2xl space-y-6">
        <div>
          <label htmlFor="name" className={labelStyle}>{t("name")}</label>
          <input id="name" name="name" autoComplete="name" maxLength={100} required className={inputStyle} />
        </div>
        <div>
          <label htmlFor="email" className={labelStyle}>{t("email")}</label>
          <input id="email" name="email" type="email" autoComplete="email" maxLength={254} required className={inputStyle} />
        </div>
        <div>
          <label htmlFor="phone" className={labelStyle}>{t("phone")}</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={30} className={inputStyle} />
        </div>
        <div>
          <label htmlFor="message" className={labelStyle}>{t("message")}</label>
          <textarea id="message" name="message" rows={6} maxLength={2000} required className={inputStyle} />
        </div>
        <button type="button" className={`${primaryButton} w-full sm:w-auto`}>{t("send")}</button>
      </form>
    </>
  );
}