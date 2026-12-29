import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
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
    <>
      <h1 className="text-3xl font-bold">{t("resetTitle")}</h1>
      <Suspense fallback={<p className="mt-6">{tLeaders("loading")}</p>}>
        <FormForLink searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function FormForLink({ searchParams }: { searchParams: Props["searchParams"] }) {
  const { token_hash: tokenHash } = await searchParams;
  return typeof tokenHash === "string" ? <ResetPasswordForm tokenHash={tokenHash} /> : <LinkExpired />;
}
