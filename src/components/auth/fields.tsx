"use client";

import { useTranslations } from "next-intl";
import { useId, useLayoutEffect, useState } from "react";
import { primaryButton } from "@/components/announcements/button-styles";
import { errorStyle, inputStyle, labelStyle } from "@/components/form-styles";
import type { AuthState } from "@/lib/auth-actions";

export function EmailField() {
  const t = useTranslations("auth");
  const id = useId();
  const [email, setEmail] = useState(""); // keeps what they typed after a mistake
  return (
    <div>
      <label htmlFor={id} className={labelStyle}>
        {t("email")}
      </label>
      <input
        id={id}
        name="email"
        type="email"
        autoComplete="username"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className={inputStyle}
      />
    </div>
  );
}

/** A password box with a button to see what was typed. */
export function PasswordField({ isNew = false }: { isNew?: boolean }) {
  const t = useTranslations("auth");
  const id = useId();
  const [password, setPassword] = useState("");
  const [isShown, setIsShown] = useState(false);

  // Next.js keeps the last pages hidden in the document. Don't leave a password in them.
  useLayoutEffect(
    () => () => {
      setPassword("");
      setIsShown(false);
    },
    [],
  );

  return (
    <div>
      <label htmlFor={id} className={labelStyle}>
        {t(isNew ? "newPassword" : "password")}
      </label>
      {isNew && <p id={`${id}-hint`} className="text-ink-soft">{t("newPasswordHint")}</p>}
      <input
        id={id}
        name="password"
        type={isShown ? "text" : "password"}
        autoComplete={isNew ? "new-password" : "current-password"}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        aria-describedby={isNew ? `${id}-hint` : undefined}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        className={inputStyle}
      />
      <button
        type="button"
        onClick={() => setIsShown(!isShown)}
        className="mt-1 min-h-12 cursor-pointer text-lg font-semibold text-brand underline underline-offset-4"
      >
        {t(isShown ? "hidePassword" : "showPassword")}
      </button>
    </div>
  );
}

/** The main button, with any error right above it. */
export function SubmitArea({
  state,
  isPending,
  label,
  pendingLabel,
}: {
  state: AuthState;
  isPending: boolean;
  label: string;
  pendingLabel: string;
}) {
  const t = useTranslations("auth.errors");
  return (
    <div className="space-y-4">
      {state.error && !isPending && (
        <p role="alert" className={errorStyle}>
          {t(state.error)}
        </p>
      )}
      <button type="submit" disabled={isPending} className={`${primaryButton} w-full text-xl`}>
        {isPending ? pendingLabel : label}
      </button>
    </div>
  );
}
