import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { routing } from "./routing";

type Messages = { [key: string]: string | Messages };

function load(locale: string): Messages {
  return JSON.parse(readFileSync(new URL(`../../messages/${locale}.json`, import.meta.url), "utf8"));
}

/** Lists every wording as "nav.home=Home". */
function entries(messages: Messages, prefix = ""): [string, string][] {
  return Object.entries(messages).flatMap(([key, value]) =>
    typeof value === "string"
      ? [[prefix + key, value] as [string, string]]
      : entries(value, `${prefix}${key}.`),
  );
}

describe.each(routing.locales)("messages/%s.json", (locale) => {
  it("has the same wording keys as English", () => {
    const keys = (name: string) => entries(load(name)).map(([key]) => key).sort();
    expect(keys(locale)).toEqual(keys("en"));
  });

  it("has nothing left blank", () => {
    expect(entries(load(locale)).filter(([, text]) => !text.trim())).toEqual([]);
  });
});
