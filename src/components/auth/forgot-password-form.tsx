"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { Link } from "@/i18n/navigation";
import { sendPasswordLink } from "@/lib/auth-actions";
import { EmailField, SubmitArea } from "./fields";

export function ForgotPasswordForm() {
  const t = useTranslations("auth");
  const [state, action, isPending] = useActionState(sendPasswordLink, {});
  return (
    <form action={action} noValidate className="space-y-6">
      <EmailField />
      <SubmitArea state={state} isPending={isPending} label={t("sendLink")} pendingLabel={t("sending")} />
      <div role="status">
        {state.sent && !isPending && (
          <p className="rounded-2xl bg-brand-soft p-4 text-lg font-semibold">{t("sent")}</p>
        )}
      </div>
      <Link href="/login" className="flex min-h-12 items-center justify-center text-lg font-semibold text-brand underline underline-offset-4">
        {t("backToLogIn")}
      </Link>
    </form>
  );
}
