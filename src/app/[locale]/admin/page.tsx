import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { LogOutButton } from "@/components/auth/log-out-button";
import { Icon } from "@/components/icon";
import { LeadersOnly } from "@/components/leaders-only";
import { PageHeader } from "@/components/page-header";
import { Link } from "@/i18n/navigation";
import { getCurrentMember } from "@/lib/current-member";
import { photos } from "@/lib/photos";

/**
 * What the pastor can manage, in order. To add something,
 * add a line here and its wording under "leaders.tools" in each
 * messages file. Only list pages that are ready to use.
 */
const tools = [
  { href: "/admin/announcements", label: "announcements", icon: "announcements" },
  { href: "/admin/calendar", label: "calendar", icon: "calendar" },
  { href: "/admin/sermons", label: "sermons", icon: "play" },
  { href: "/admin/messages", label: "messages", icon: "mail" },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("leaders");
  return { title: t("title"), robots: { index: false } };
}

export default function DashboardPage() {
  const t = useTranslations("leaders");
  return (
    <>
      <PageHeader title={t("title")} photo={photos.connect}>
        {/* Holds its line while the name loads, so the page doesn't jump. */}
        <p className="min-h-[1.5em]">
          <Suspense>
            <Greeting />
          </Suspense>
        </p>
      </PageHeader>
      <LeadersOnly>
        <Dashboard />
      </LeadersOnly>
    </>
  );
}

async function Greeting() {
  const t = await getTranslations("leaders");
  const member = await getCurrentMember();
  return member?.full_name && t("hello", { name: member.full_name });
}

async function Dashboard() {
  const t = await getTranslations("leaders");
  return (
    <div className="max-w-2xl">
      <Link
        href="/admin/announcements/new"
        className="gloss flex items-center gap-5 rounded-3xl bg-sun p-6 font-display text-2xl leading-tight font-semibold transition-colors hover:bg-sun-dark sm:p-8 sm:text-3xl"
      >
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-ink text-white">
          <Icon name="plus" className="size-8" />
        </span>
        {t("newAnnouncement")}
      </Link>
      <ul className="card mt-5 divide-y divide-line">
        {tools.map(({ href, label, icon }) => (
          <li key={href}>
            <Link href={href} className="group flex items-center gap-5 p-6 sm:px-8">
              <Icon name={icon} className="size-10 text-brand" />
              <span className="min-w-0 grow">
                <span className="block font-display text-2xl leading-tight font-semibold group-hover:text-brand">
                  {t(`tools.${label}.title`)}
                </span>
                <span className="mt-1 block text-lg text-ink-soft">{t(`tools.${label}.hint`)}</span>
              </span>
              <Icon name="next" className="size-7 text-brand" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-8">
        <LogOutButton />
      </div>
    </div>
  );
}
