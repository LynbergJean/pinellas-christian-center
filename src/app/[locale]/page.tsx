import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Giving } from "@/components/giving";
import { VisitUs } from "@/components/visit-us";
import { CHURCH_NAME } from "@/lib/church";
import { listAnnouncements } from "@/lib/announcements";

export default function Home() {
  const t = useTranslations("announcements");
  return (
    <>
      <h1 className="text-3xl font-bold">{CHURCH_NAME}</h1>
      <VisitUs />
      <Suspense fallback={<p className="mt-6">{t("loading")}</p>}>
        <Announcements />
      </Suspense>
      <Giving />
    </>
  );
}

async function Announcements() {
  const t = await getTranslations("announcements");
  const { announcements, error } = await listAnnouncements({ status: "published" });
  if (error) throw error;
  if (announcements.length === 0) return <p className="mt-6">{t("empty")}</p>;

  return (
    <ul>
      {announcements.map((announcement) => (
        <li key={announcement.id} className="mt-6">
          <h2 className="text-2xl font-semibold">{announcement.title}</h2>
          <p className="whitespace-pre-line">{announcement.body}</p>
        </li>
      ))}
    </ul>
  );
}
