import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { primaryButton } from "@/components/announcements/button-styles";
import { LogOutButton } from "@/components/auth/log-out-button";
import { LeadersOnly } from "@/components/leaders-only";
import { Link } from "@/i18n/navigation";
import { getCurrentMember } from "@/lib/current-member";

/**
 * What the pastor can manage, in order. To add something, such as the
 * calendar, add a line here and its wording under "leaders.tools" in each
 * messages file. Only list pages that are ready to use.
 */
const tools = [{ href: "/admin/announcements", label: "announcements" }] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("leaders");
  return { title: t("title"), robots: { index: false } };
}

export default function DashboardPage() {
  const t = useTranslations("leaders");
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">{t("title")}</h1>
      <LeadersOnly>
        <Dashboard />
      </LeadersOnly>
    </>
  );
}

async function Dashboard() {
  const t = await getTranslations("leaders");
  const member = await getCurrentMember();
  return (
    <div className="max-w-2xl space-y-6">
      {member?.full_name && <p className="text-xl">{t("hello", { name: member.full_name })}</p>}
      <Link href="/admin/announcements/new" className={`${primaryButton} w-full text-xl`}>
        {t("newAnnouncement")}
      </Link>
      <ul className="space-y-4">
        {tools.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className="block rounded-lg border-2 border-brand p-5 hover:bg-brand-soft">
              <span className="block text-2xl font-bold text-brand underline">{t(`tools.${label}.title`)}</span>
              <span className="mt-1 block text-lg">{t(`tools.${label}.hint`)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <LogOutButton />
    </div>
  );
}
