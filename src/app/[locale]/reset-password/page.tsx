import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AuthPage } from "@/components/auth/auth-page";
import { LinkExpired } from "@/components/auth/link-expired";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

type Props = PageProps<"/[locale]/reset-password">;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("resetTitle"), robots: { index: false } };
}

/** Where the link in the password email lands. */
export default function ResetPasswordPage({ searchParams }: Props) {
  const t = useTranslations("auth");
  const tLeaders = useTranslations("leaders");
  return (
    <AuthPage title={t("resetTitle")}>
      <Suspense fallback={<p className="text-lg">{tLeaders("loading")}</p>}>
        <FormForLink searchParams={searchParams} />
      </Suspense>
    </AuthPage>
  );
}

async function FormForLink({ searchParams }: { searchParams: Props["searchParams"] }) {
  const { token_hash: tokenHash } = await searchParams;
  return typeof tokenHash === "string" ? <ResetPasswordForm tokenHash={tokenHash} /> : <LinkExpired />;
}
