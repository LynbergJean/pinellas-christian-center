import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AuthPage } from "@/components/auth/auth-page";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("forgotTitle"), robots: { index: false } };
}

export default function ForgotPasswordPage() {
  const t = useTranslations("auth");
  return (
    <AuthPage title={t("forgotTitle")} hint={t("forgotHint")}>
      <ForgotPasswordForm />
    </AuthPage>
  );
}
