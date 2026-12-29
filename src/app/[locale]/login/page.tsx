import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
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
    <>
      <h1 className="text-3xl font-bold">{t("logIn")}</h1>
      <p className="mt-2 text-lg">{t("logInHint")}</p>
      <Suspense fallback={<p className="mt-6">{tLeaders("loading")}</p>}>
        <FormUnlessLoggedIn searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function FormUnlessLoggedIn({ searchParams }: { searchParams: Props["searchParams"] }) {
  const t = await getTranslations("auth");
  const { error } = await searchParams;
  if (await getCurrentMember()) redirect({ href: "/admin", locale: await getLocale() });
  return (
    <>
      {/* From src/app/auth/confirm. */}
      {error === "link-expired" && <p className="mt-6 text-lg font-bold">{t("errors.expired")}</p>}
      <LoginForm />
    </>
  );
}
