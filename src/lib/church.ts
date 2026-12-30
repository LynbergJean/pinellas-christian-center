import type { Locale } from "@/i18n/routing";

/** The church's name is the same in every language. */
export const CHURCH_NAME = "Pinellas Christian Center";

type ChurchInfo = {
  address: string | null;
  phone: string | null;
  serviceTimes: {
    /** A key under "days" in the messages files. */
    day: "sunday" | "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday";
    time: string;
    name: Record<Locale, string>;
  }[];
  zelle: {
    /** The email or phone number that receives the money. */
    sendTo: string;
    /** The name the bank shows before sending, so people can check it. */
    accountName: string;
  } | null;
};

/**
 * What the home page shows. While something is null or empty, the page says
 * it's coming soon.
 *
 * Get the Zelle details from the church in writing and check every character:
 * people send money to what is typed here.
 *
 * Examples:
 *   address: "Street, City, FL ZIP",
 *   phone: "(727) 555-0100",
 *   serviceTimes: [{ day: "sunday", time: "10:00 AM", name: { ht: "Adorasyon", en: "Worship" } }],
 *   zelle: { sendTo: "name@example.com", accountName: "Name on the account" },
 */
export const churchInfo: ChurchInfo = {
  address: "1315 9th Ave N, St. Petersburg, FL 33705",
  phone: "(727) 898-2389",
  serviceTimes: [
    {
      day: "sunday",
      // \u00a0 keeps the dash on the first line when a phone needs two.
      time: "10:00 AM\u00a0– 1:00 PM",
      name: { ht: "Sèvis Dimanch", en: "Sunday Service" },
    },
  ],
  zelle: null,
};

/** Opens directions in Google Maps, in the app if the phone has it. */
export function directionsUrl(address: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}

/** Makes a US phone number tappable, however it is typed. */
export function phoneUrl(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `tel:+${digits.length === 10 ? `1${digits}` : digits}`;
}
