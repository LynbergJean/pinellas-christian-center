import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { io } from "next/cache";
import { Suspense } from "react";
import { textFor } from "@/lib/announcement-text";
import { churchToday, eventsOn, WEEKDAYS, weekdayOf, weekOf } from "@/lib/calendar";
import { listEvents, type CalendarEvent } from "@/lib/events";
import { formatDay } from "@/lib/format-date";
import { EventTime } from "./event-time";

/** The home page's calendar: this Sunday through next Sunday. */
export function WeeklyCalendar() {
  const t = useTranslations("calendar");
  return (
    <section id="calendar" aria-labelledby="calendar-title" className="pb-12 sm:pb-20">
      <h2 id="calendar-title" className="text-4xl leading-tight font-semibold sm:text-5xl">
        {t("title")}
      </h2>
      <p className="mt-2 mb-6 text-xl sm:mb-8">{t("hint")}</p>
      <Suspense fallback={<p className="text-xl">{t("loading")}</p>}>
        <Week />
      </Suspense>
    </section>
  );
}

async function Week() {
  const t = await getTranslations("calendar");
  const days = await getTranslations("days");
  const locale = await getLocale();
  await io(); // so it's today's date, not the date the site was built
  const today = churchToday();
  const week = weekOf(today);
  const events = await listEvents(week[0], week[7]);
  if (!events?.length) return <p className="text-xl">{t(events ? "empty" : "error")}</p>;

  return (
    <ol className="card divide-y divide-line overflow-hidden">
      {week.map((day) => {
        const isToday = day === today;
        const planned = eventsOn(day, events);
        return (
          <li
            key={day}
            aria-current={isToday ? "date" : undefined}
            className={`grid gap-x-8 gap-y-3 px-5 py-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:px-8 ${isToday ? "bg-sun/25" : ""}`}
          >
            <h3 className="flex flex-wrap items-baseline gap-x-3 sm:block">
              <span className="text-2xl leading-tight font-semibold">{days(WEEKDAYS[weekdayOf(day)])}</span>
              <span className="text-lg text-ink-soft sm:block">{formatDay(day, locale)}</span>
              {isToday && (
                <span className="rounded-full bg-sun px-3 py-0.5 font-semibold sm:mt-1 sm:inline-block">{t("today")}</span>
              )}
            </h3>
            {planned.length > 0 ? (
              <ul className="space-y-5">
                {planned.map((event) => (
                  <PlannedEvent key={event.id} event={event} />
                ))}
              </ul>
            ) : (
              <p className="text-lg text-ink-soft">{t("nothing")}</p>
            )}
          </li>
        );
      })}
    </ol>
  );
}

async function PlannedEvent({ event }: { event: CalendarEvent }) {
  const t = await getTranslations("calendar");
  const locale = await getLocale();
  const text = textFor(event, locale);
  return (
    <li className="md:flex md:gap-6">
      <p className="text-lg font-semibold text-brand md:w-48 md:shrink-0">
        <EventTime event={event} />
      </p>
      <div className="min-w-0">
        <div lang={text.language}>
          <h4 className="text-xl leading-snug font-semibold wrap-anywhere">{text.title}</h4>
          {text.body && <p className="mt-1 text-lg whitespace-pre-line wrap-anywhere">{text.body}</p>}
        </div>
        {text.language !== locale && <p className="mt-1 text-ink-soft">{t(`onlyIn.${text.language}`)}</p>}
      </div>
    </li>
  );
}
