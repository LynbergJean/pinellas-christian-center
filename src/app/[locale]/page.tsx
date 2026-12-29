import { LatestAnnouncements } from "@/components/announcements/latest-announcements";
import { WeeklyCalendar } from "@/components/calendar/weekly-calendar";
import { Explore } from "@/components/explore";
import { Giving } from "@/components/giving";
import { Hero } from "@/components/hero";
import { VisitUs } from "@/components/visit-us";

export default function Home() {
  return (
    <>
      <Hero />
      <LatestAnnouncements />
      <WeeklyCalendar />
      <Explore />
      <VisitUs />
      <Giving />
    </>
  );
}
