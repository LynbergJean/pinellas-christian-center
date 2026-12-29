"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { secondaryButton } from "@/components/announcements/button-styles";
import { logOut } from "@/lib/auth-actions";

export function LogOutButton() {
  const t = useTranslations("leaders");
  const [, action, isPending] = useActionState(logOut.bind(null, useLocale()), undefined);
  return (
    <form action={action}>
      <button type="submit" disabled={isPending} className={`${secondaryButton} w-full sm:w-auto`}>
        {t(isPending ? "loggingOut" : "logOut")}
      </button>
    </form>
  );
}
