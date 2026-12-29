import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("forgotTitle"), robots: { index: false } };
}

export default function ForgotPasswordPage() {
  const t = useTranslations("auth");
  return (
    <>
      <h1 className="text-3xl font-bold">{t("forgotTitle")}</h1>
      <p className="mt-2 max-w-md text-lg">{t("forgotHint")}</p>
      <ForgotPasswordForm />
    </>
  );
}
