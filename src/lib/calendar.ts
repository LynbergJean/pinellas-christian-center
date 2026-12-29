/** Days of the week as keys under "days" in the messages files. 0 is Sunday, like in the database. */
export const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

/** When something happens: every week on a weekday, or once on a date. */
type When = { weekday: number | null; event_date: string | null; start_time: string };

// Dates here are plain text like "2027-01-03", with no time or time zone, so
// they can't slip to the day before. Noon in UTC is only used to count days.
const asDate = (day: string) => new Date(`${day}T12:00:00Z`);

export const weekdayOf = (day: string) => asDate(day).getUTCDay();

function addDays(day: string, count: number) {
  const date = asDate(day);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

/** Today's date at the church, wherever the website is hosted. */
export function churchToday(now = new Date()) {
  return now.toLocaleDateString("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

/** The 8 days from this week's Sunday through next Sunday. */
export function weekOf(today: string) {
  const sunday = addDays(today, -weekdayOf(today));
  return Array.from({ length: 8 }, (_, count) => addDays(sunday, count));
}

/** What happens on one day, earliest first. */
export function eventsOn<T extends When>(day: string, events: T[]) {
  return events
    .filter((event) => event.event_date === day || event.weekday === weekdayOf(day))
    .sort((a, b) => a.start_time.localeCompare(b.start_time));
}

/** Writes "19:30:00" as "7:30 PM". */
export function formatTime(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}
