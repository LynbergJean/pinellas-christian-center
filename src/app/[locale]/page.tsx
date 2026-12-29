import { LatestAnnouncements } from "@/components/announcements/latest-announcements";
import { Giving } from "@/components/giving";
import { Hero } from "@/components/hero";
import { VisitUs } from "@/components/visit-us";

export default function Home() {
  return (
    <>
      <Hero />
      <LatestAnnouncements />
      <VisitUs />
      <Giving />
    </>
  );
}
