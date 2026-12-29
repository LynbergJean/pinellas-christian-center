import { LatestAnnouncements } from "@/components/announcements/latest-announcements";
import { Explore } from "@/components/explore";
import { Giving } from "@/components/giving";
import { Hero } from "@/components/hero";
import { VisitUs } from "@/components/visit-us";

export default function Home() {
  return (
    <>
      <Hero />
      <LatestAnnouncements />
      <Explore />
      <VisitUs />
      <Giving />
    </>
  );
}
