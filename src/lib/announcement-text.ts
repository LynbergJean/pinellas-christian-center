import { hasLocale } from "next-intl";
import { routing, type Locale } from "@/i18n/routing";

export type AnnouncementText = { title: string; body: string };
export type AnnouncementTexts = Partial<Record<Locale, AnnouncementText>>;

type Row = AnnouncementText & { language: string; translations: unknown };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** Gathers a post's original text and its translations into one list, by language. */
export function textsByLanguage(row: Row): { original: Locale; texts: AnnouncementTexts } {
  const original = hasLocale(routing.locales, row.language) ? row.language : routing.defaultLocale;
  const texts: AnnouncementTexts = {};
  for (const locale of routing.locales) {
    // The database doesn't check what's inside translations, so check it here.
    const text = isObject(row.translations) ? row.translations[locale] : undefined;
    if (isObject(text) && typeof text.title === "string" && text.title) {
      texts[locale] = { title: text.title, body: typeof text.body === "string" ? text.body : "" };
    }
  }
  texts[original] = { title: row.title, body: row.body };
  return { original, texts };
}

/** The post in the reader's language, or as it was first written if there's no translation. */
export function textFor(row: Row, locale: Locale): AnnouncementText & { language: Locale } {
  const { original, texts } = textsByLanguage(row);
  const text = texts[locale];
  return text ? { ...text, language: locale } : { title: row.title, body: row.body, language: original };
}
