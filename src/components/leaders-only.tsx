import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense, type ReactNode } from "react";
import { LogOutButton } from "@/components/auth/log-out-button";
import { redirect } from "@/i18n/navigation";
import { getCurrentMember } from "@/lib/current-member";

/**
 * Shows its contents to leaders and admins. Sends visitors to the login page.
 * Put it around the contents of every page under /admin.
 * The database is what actually stops other people from changing anything.
 */
export function LeadersOnly({ children }: { children: ReactNode }) {
  const t = useTranslations("leaders");
  return (
    <Suspense fallback={<p>{t("loading")}</p>}>
      <Check>{children}</Check>
    </Suspense>
  );
}

async function Check({ children }: { children: ReactNode }) {
  const t = await getTranslations("leaders");
  const member = await getCurrentMember();
  if (!member) redirect({ href: "/login", locale: await getLocale() });
  if (member?.isStaff) return children;
  return (
    <div className="space-y-6">
      <p className="text-lg">{t("notLeader")}</p>
      <LogOutButton />
    </div>
  );
}
