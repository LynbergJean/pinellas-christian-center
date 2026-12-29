import { LatestAnnouncements } from "@/components/announcements/latest-announcements";
import { Giving } from "@/components/giving";
import { VisitUs } from "@/components/visit-us";
import { CHURCH_NAME } from "@/lib/church";

export default function Home() {
  return (
    <>
      <h1 className="text-3xl font-bold">{CHURCH_NAME}</h1>
      <LatestAnnouncements />
      <VisitUs />
      <Giving />
    </>
  );
}
