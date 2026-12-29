import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AuthPage } from "@/components/auth/auth-page";
import { LoginForm } from "@/components/auth/login-form";
import { errorStyle } from "@/components/form-styles";
import { redirect } from "@/i18n/navigation";
import { getCurrentMember } from "@/lib/current-member";

type Props = PageProps<"/[locale]/login">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("logIn"), robots: { index: false } };
}

export default function LoginPage({ searchParams }: Props) {
  const t = useTranslations("auth");
  const tLeaders = useTranslations("leaders");
  return (
    <AuthPage title={t("logIn")} hint={t("logInHint")}>
      <Suspense fallback={<p className="text-lg">{tLeaders("loading")}</p>}>
        <FormUnlessLoggedIn searchParams={searchParams} />
      </Suspense>
    </AuthPage>
  );
}

async function FormUnlessLoggedIn({ searchParams }: { searchParams: Props["searchParams"] }) {
  const t = await getTranslations("auth");
  const { error } = await searchParams;
  if (await getCurrentMember()) redirect({ href: "/admin", locale: await getLocale() });
  return (
    <>
      {/* From src/app/auth/confirm. */}
      {error === "link-expired" && <p className={`mb-6 ${errorStyle}`}>{t("errors.expired")}</p>}
      <LoginForm />
    </>
  );
}
