import { expect, it } from "vitest";
import { churchToday, eventsOn, formatTime, weekOf } from "./calendar";

it("knows what day it is at the church", () => {
  expect(churchToday(new Date("2027-01-03T04:59:00Z"))).toBe("2027-01-02"); // still Saturday night in Florida
  expect(churchToday(new Date("2027-01-03T05:00:00Z"))).toBe("2027-01-03");
  expect(churchToday(new Date("2027-07-04T04:00:00Z"))).toBe("2027-07-04"); // summer time
});

it.each([
  ["2027-01-03", "2027-01-03", "2027-01-10"], // a Sunday starts its own week
  ["2027-01-02", "2026-12-27", "2027-01-03"], // across New Year
  ["2027-03-16", "2027-03-14", "2027-03-21"], // the clocks change on March 14
])("shows Sunday to Sunday around %s", (today, first, last) => {
  const week = weekOf(today);
  expect(week).toHaveLength(8);
  expect([week[0], week[7]]).toEqual([first, last]);
});

it("puts weekly and one-time events on the right days, earliest first", () => {
  const service = { weekday: 0, event_date: null, start_time: "10:00:00" };
  const breakfast = { weekday: null, event_date: "2027-01-10", start_time: "08:00:00" };
  const events = [service, breakfast];
  expect(eventsOn("2027-01-03", events)).toEqual([service]);
  expect(eventsOn("2027-01-04", events)).toEqual([]);
  expect(eventsOn("2027-01-10", events)).toEqual([breakfast, service]);
});

it.each([
  ["00:05:00", "12:05 AM"],
  ["09:30:00", "9:30 AM"],
  ["12:00:00", "12:00 PM"],
  ["19:30:00", "7:30 PM"],
])("writes %s as %s", (time, written) => {
  expect(formatTime(time)).toBe(written);
});
