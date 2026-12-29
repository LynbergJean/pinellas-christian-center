import { getLocale, getTranslations } from "next-intl/server";
import { io } from "next/cache";
import { primaryButton, secondaryButton } from "@/components/announcements/button-styles";
import { Icon } from "@/components/icon";
import { Link } from "@/i18n/navigation";
import { textFor } from "@/lib/announcement-text";
import { churchToday, WEEKDAYS, weekdayOf, weekOf } from "@/lib/calendar";
import { listEvents, type CalendarEvent } from "@/lib/events";
import { formatDay } from "@/lib/format-date";
import { DeleteEvent } from "./delete-event";
import { EventTime } from "./event-time";

/** The pastor's list of events, with buttons to add, edit and delete. */
export async function CalendarManager() {
  const t = await getTranslations("calendarEditor");
  const tPublic = await getTranslations("calendar");
  await io(); // so it's today's date, not the date the site was built
  // Starts from Sunday, so everything on the home page can be changed here.
  const events = await listEvents(weekOf(churchToday())[0]);

  return (
    <>
      <Link href="/admin/calendar/new" className={`${primaryButton} w-full text-xl sm:w-auto sm:justify-self-start`}>
        <Icon name="plus" />
        {t("new")}
      </Link>
      {events ? (
        <>
          <EventList title={t("weekly")} empty={t("weeklyEmpty")} events={events.filter((e) => e.weekday !== null)} />
          <EventList title={t("once")} empty={t("onceEmpty")} events={events.filter((e) => e.weekday === null)} />
        </>
      ) : (
        <p className="mt-8 text-xl">{tPublic("error")}</p>
      )}
    </>
  );
}

async function EventList({ title, empty, events }: { title: string; empty: string; events: CalendarEvent[] }) {
  const t = await getTranslations("calendarEditor");
  const days = await getTranslations("days");
  const locale = await getLocale();
  return (
    <section className="mt-10">
      <h2 className="text-3xl leading-tight font-semibold">{title}</h2>
      {events.length === 0 && <p className="mt-3 text-xl">{empty}</p>}
      <ul className="mt-4 grid gap-4">
        {events.map((event) => {
          const text = textFor(event, locale);
          const weekday = days(WEEKDAYS[event.weekday ?? weekdayOf(event.event_date!)]);
          return (
            <li key={event.id} className="card p-6 sm:flex sm:items-center sm:justify-between sm:gap-8">
              <div className="min-w-0">
                <p className="text-lg text-ink-soft">
                  {weekday}
                  {event.event_date && `, ${formatDay(event.event_date, locale)}`}
                  {" · "}
                  <EventTime event={event} />
                </p>
                <h3 lang={text.language} className="mt-1 text-2xl leading-tight font-semibold wrap-anywhere">
                  {text.title}
                </h3>
              </div>
              <div className="mt-4 flex flex-wrap gap-3 sm:mt-0 sm:max-w-[60%] sm:shrink-0 sm:justify-end">
                <Link href={`/admin/calendar/${event.id}`} aria-label={`${t("edit")}: ${text.title}`} className={secondaryButton}>
                  <Icon name="edit" />
                  {t("edit")}
                </Link>
                <DeleteEvent id={event.id} title={text.title} isWeekly={event.weekday !== null} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
