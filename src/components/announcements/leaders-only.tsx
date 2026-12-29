import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense, type ReactNode } from "react";
import { getCurrentMember } from "@/lib/current-member";

/**
 * Shows its contents to leaders and admins, and a short message to anyone else.
 * The database is what actually stops other people from changing anything.
 *
 * When the login page exists, link to it from here.
 */
export function LeadersOnly({ children }: { children: ReactNode }) {
  const t = useTranslations("announcementEditor");
  return (
    <Suspense fallback={<p>{t("loading")}</p>}>
      <Check>{children}</Check>
    </Suspense>
  );
}

async function Check({ children }: { children: ReactNode }) {
  const t = await getTranslations("announcementEditor");
  const member = await getCurrentMember();
  return member?.isStaff ? children : <p className="text-lg">{t("leadersOnly")}</p>;
}
