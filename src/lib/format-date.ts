import type { Locale } from "@/i18n/routing";

// Browsers and Node.js don't know Kreyòl dates, so the months are written out here.
const KREYOL_MONTHS = [
  "janvye", "fevriye", "mas", "avril", "me", "jen",
  "jiyè", "out", "septanm", "oktòb", "novanm", "desanm",
];

/** Writes a plain date like "2027-01-03" as "January 3" or "3 janvye", with the year if asked. */
export function formatDay(day: string, locale: Locale, withYear = false): string {
  const [year, month, date] = day.split("-").map(Number);
  if (locale === "ht") return `${date === 1 ? "1ye" : date} ${KREYOL_MONTHS[month - 1]}${withYear ? ` ${year}` : ""}`;
  return new Date(`${day}T12:00:00Z`).toLocaleDateString(locale, {
    month: "long",
    day: "numeric",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  });
}

/** Writes a date as "December 28, 2026" or "28 desanm 2026", in the church's time zone. */
export function formatDate(isoDate: string, locale: Locale): string {
  const date = new Date(isoDate);
  const timeZone = "America/New_York";
  if (locale !== "ht") return date.toLocaleDateString(locale, { dateStyle: "long", timeZone });

  const [month, day, year] = date
    .toLocaleDateString("en-US", { month: "numeric", day: "numeric", year: "numeric", timeZone })
    .split("/")
    .map(Number);
  return `${day === 1 ? "1ye" : day} ${KREYOL_MONTHS[month - 1]} ${year}`;
}
