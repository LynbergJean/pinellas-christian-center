import { defineRouting } from "next-intl/routing";

/**
 * The site's languages. Each page's address starts with one of these codes,
 * such as /ht/sermons. "ht" is the standard code for Haitian Creole.
 *
 * A first-time visitor gets the language their phone or computer is set to.
 * If we don't have that language, they get the default one.
 */
export const routing = defineRouting({
  locales: ["ht", "en"],
  defaultLocale: "ht",
});

export type Locale = (typeof routing.locales)[number];

/** What each language calls itself, for the language button. */
export const languageNames: Record<Locale, string> = {
  ht: "Kreyòl",
  en: "English",
};
