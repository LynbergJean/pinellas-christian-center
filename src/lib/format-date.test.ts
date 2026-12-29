import { expect, it } from "vitest";
import { formatDate } from "./format-date";

it.each([
  ["2026-12-28T15:00:00Z", "28 desanm 2026", "December 28, 2026"],
  ["2027-01-01T03:00:00Z", "31 desanm 2026", "December 31, 2026"], // still the 31st in Florida
  ["2027-08-01T15:00:00Z", "1ye out 2027", "August 1, 2027"],
])("writes %s in both languages", (date, kreyol, english) => {
  expect(formatDate(date, "ht")).toBe(kreyol);
  expect(formatDate(date, "en")).toBe(english);
});
