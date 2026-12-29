"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { primaryButton } from "@/components/announcements/button-styles";
import { errorStyle, inputStyle, labelStyle } from "@/components/form-styles";
import { sendMessage } from "@/lib/connect-actions";

export function ConnectForm() {
  const t = useTranslations("connect");
  const [state, action, isPending] = useActionState(sendMessage, {});

  if (state.sent) {
    return (
      <p role="status" className="max-w-2xl rounded-2xl bg-brand-soft px-4 py-3 text-xl font-semibold">
        {t("sent")}
      </p>
    );
  }

  return (
    <form action={action} noValidate className="max-w-2xl space-y-6">
      <div>
        <label htmlFor="name" className={labelStyle}>{t("name")}</label>
        <input id="name" name="name" autoComplete="name" maxLength={100} defaultValue={state.values?.name} aria-invalid={state.error === "name"} className={inputStyle} />
      </div>
      <div>
        <label htmlFor="email" className={labelStyle}>{t("email")}</label>
        <input id="email" name="email" type="email" autoComplete="email" maxLength={254} defaultValue={state.values?.email} aria-invalid={state.error === "email"} className={inputStyle} />
      </div>
      <div>
        <label htmlFor="phone" className={labelStyle}>{t("phone")}</label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={30} defaultValue={state.values?.phone} className={inputStyle} />
      </div>
      <div>
        <label htmlFor="message" className={labelStyle}>{t("message")}</label>
        <textarea id="message" name="message" rows={6} maxLength={2000} defaultValue={state.values?.message} aria-invalid={state.error === "message"} className={inputStyle} />
      </div>
      {state.error && !isPending && (
        <p role="alert" className={errorStyle}>{t(`errors.${state.error}`)}</p>
      )}
      <button type="submit" disabled={isPending} className={`${primaryButton} w-full sm:w-auto`}>
        {isPending ? t("sending") : t("send")}
      </button>
    </form>
  );
}