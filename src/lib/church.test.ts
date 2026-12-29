import { describe, expect, it } from "vitest";
import { directionsUrl, phoneUrl } from "./church";

describe("phoneUrl", () => {
  it.each(["(727) 555-0100", "727-555-0100", "+1 727 555 0100"])("makes %s tappable", (phone) => {
    expect(phoneUrl(phone)).toBe("tel:+17275550100");
  });
});

describe("directionsUrl", () => {
  it("keeps the whole address in one piece", () => {
    const url = new URL(directionsUrl("1 Main St #2, Largo & Co, FL"));
    expect(url.searchParams.get("destination")).toBe("1 Main St #2, Largo & Co, FL");
  });
});
