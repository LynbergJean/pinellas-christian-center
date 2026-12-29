import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { LeadersOnly } from "@/components/leaders-only";
import { formatDate } from "@/lib/format-date";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("leaders.tools.messages");
  return { title: t("title"), robots: { index: false } };
}

export default function MessagesPage() {
  const t = useTranslations("leaders.tools.messages");
  return (
    <>
      <h1 className="mb-8 text-4xl leading-tight font-semibold sm:text-5xl">{t("title")}</h1>
      <LeadersOnly>
        <MessageList />
      </LeadersOnly>
    </>
  );
}

/** The 100 newest messages from the Connect page. */
async function MessageList() {
  const t = await getTranslations("leaders.tools.messages");
  const locale = await getLocale();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("connect_messages")
    .select("id, name, email, phone, message, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    console.error("Could not load messages", error);
    return <p className="text-xl">{t("error")}</p>;
  }
  if (data.length === 0) return <p className="text-xl">{t("empty")}</p>;

  return (
    <ul className="grid gap-4">
      {data.map((item) => (
        <li key={item.id} className="card p-6">
          <p className="text-ink-soft">{formatDate(item.created_at, locale)}</p>
          <h2 className="mt-1 text-2xl leading-tight font-semibold wrap-anywhere">{item.name}</h2>
          <p className="mt-2 text-lg wrap-anywhere">
            <a href={`mailto:${item.email}`} className="font-semibold text-brand underline underline-offset-4">
              {item.email}
            </a>
          </p>
          {item.phone && <p className="mt-1 text-lg wrap-anywhere">{item.phone}</p>}
          <p className="mt-4 text-lg whitespace-pre-wrap wrap-anywhere">{item.message}</p>
        </li>
      ))}
    </ul>
  );
}