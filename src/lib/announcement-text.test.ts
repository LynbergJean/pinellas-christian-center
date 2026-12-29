import { describe, expect, it } from "vitest";
import { textFor, textsByLanguage } from "./announcement-text";

const kreyol = { title: "Sèvis dimanch", body: "Vini a 10 è.", language: "ht" };
const english = { title: "Sunday service", body: "Join us at 10." };

describe("textFor", () => {
  it("uses the reader's language", () => {
    const row = { ...kreyol, translations: { en: english } };
    expect(textFor(row, "en")).toEqual({ ...english, language: "en" });
    expect(textFor(row, "ht")).toEqual(kreyol);
  });

  it("falls back to the original when there's no translation", () => {
    expect(textFor({ ...kreyol, translations: {} }, "en")).toEqual(kreyol);
  });

  it.each([null, [], "text", { en: "text" }, { en: { title: {} } }, { en: { title: "" } }])(
    "ignores a damaged translation: %j",
    (translations) => {
      expect(textFor({ ...kreyol, translations }, "en")).toEqual(kreyol);
    },
  );
});

describe("textsByLanguage", () => {
  it("never lets a translation replace the original", () => {
    const row = { ...kreyol, translations: { ht: english } };
    expect(textsByLanguage(row).texts.ht).toEqual({ title: kreyol.title, body: kreyol.body });
  });
});
