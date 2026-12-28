import { describe, expect, it } from "vitest";
import { fileTypeFromName, normalizeInstagramUrl } from "./media";

describe("fileTypeFromName", () => {
  it.each([
    ["PTT-20261228-WA0003.opus", "audio", "audio/ogg"],
    ["WhatsApp Audio 2026-12-28 at 09.15.00.ogg", "audio", "audio/ogg"],
    ["IMG_0042.MOV", "video", "video/quicktime"],
    ["reel.mp4", "video", "video/mp4"],
  ])("recognizes %s", (name, kind, mimeType) => {
    expect(fileTypeFromName(name)).toMatchObject({ kind, mimeType });
  });

  it.each(["flyer.pdf", "noextension", "page.html", "trick.constructor"])("rejects %s", (name) => {
    expect(fileTypeFromName(name)).toBeNull();
  });
});

describe("normalizeInstagramUrl", () => {
  it.each([
    ["https://www.instagram.com/reel/DAbc_12-3/?igsh=xyz", "https://www.instagram.com/reel/DAbc_12-3/"],
    ["https://instagram.com/reels/DAbc123", "https://www.instagram.com/reel/DAbc123/"],
    ["  https://www.instagram.com/p/DAbc123/ ", "https://www.instagram.com/p/DAbc123/"],
    ["https://www.instagram.com/some.church/reel/DAbc123/", "https://www.instagram.com/reel/DAbc123/"],
  ])("cleans up %s", (input, expected) => {
    expect(normalizeInstagramUrl(input)).toBe(expected);
  });

  it.each([
    "not a link",
    "https://www.instagram.com/some.church/",
    "https://www.instagram.com/stories/some.church/123/",
    "https://www.instagram.com/share/reel/BAabc/",
    "https://instagram.com.evil.example/p/DAbc123/",
    "javascript:alert(1)",
  ])("rejects %s", (input) => {
    expect(normalizeInstagramUrl(input)).toBeNull();
  });
});
