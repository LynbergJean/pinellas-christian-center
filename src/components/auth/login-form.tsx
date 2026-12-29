"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { Link } from "@/i18n/navigation";
import { logIn } from "@/lib/auth-actions";
import { EmailField, PasswordField, SubmitArea } from "./fields";

export function LoginForm() {
  const t = useTranslations("auth");
  const [state, action, isPending] = useActionState(logIn.bind(null, useLocale()), {});
  return (
    <form action={action} noValidate className="space-y-6">
      <EmailField />
      <PasswordField />
      <SubmitArea state={state} isPending={isPending} label={t("logIn")} pendingLabel={t("loggingIn")} />
      <Link href="/forgot-password" className="flex min-h-12 items-center justify-center text-lg font-semibold text-brand underline underline-offset-4">
        {t("forgot")}
      </Link>
    </form>
  );
}
