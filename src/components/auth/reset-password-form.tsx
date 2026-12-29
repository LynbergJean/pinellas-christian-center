"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { resetPassword } from "@/lib/auth-actions";
import { LinkExpired } from "./link-expired";
import { PasswordField, SubmitArea } from "./fields";

export function ResetPasswordForm({ tokenHash }: { tokenHash: string }) {
  const t = useTranslations("auth");
  const [state, action, isPending] = useActionState(resetPassword.bind(null, useLocale(), tokenHash), {});
  if (state.error === "expired") return <LinkExpired />;
  return (
    <form action={action} noValidate className="mt-6 max-w-md space-y-6">
      <PasswordField isNew />
      <SubmitArea state={state} isPending={isPending} label={t("savePassword")} pendingLabel={t("saving")} />
    </form>
  );
}
