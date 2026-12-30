import { describe, expect, it } from "vitest";
import { isFacebookShareLink, readVideoLink, siteName, sourceOf, videoColumns } from "./video-links";

describe("readVideoLink", () => {
  it.each([
    "https://www.youtube.com/watch?v=aB3_-6789xY",
    "https://m.youtube.com/watch?app=desktop&v=aB3_-6789xY&t=90s",
    "https://youtu.be/aB3_-6789xY?si=tracking",
    "https://www.youtube.com/live/aB3_-6789xY?feature=shared",
    "https://youtube.com/shorts/aB3_-6789xY",
    "https://www.youtube-nocookie.com/embed/aB3_-6789xY",
    "  youtu.be/aB3_-6789xY ",
  ])("finds the YouTube video in %s", (link) => {
    expect(readVideoLink(link)).toEqual({ site: "youtube", id: "aB3_-6789xY" });
  });

  it.each([
    ["https://www.facebook.com/watch/?v=123456789&ref=sharing", "https://www.facebook.com/video.php?v=123456789"],
    ["https://m.facebook.com/watch/live/?v=123456789", "https://www.facebook.com/video.php?v=123456789"],
    ["https://www.facebook.com/some.church/videos/123456789/", "https://www.facebook.com/video.php?v=123456789"],
    ["facebook.com/some.church/videos/sunday-worship/123456789", "https://www.facebook.com/video.php?v=123456789"],
    ["https://www.facebook.com/reel/123456789?s=1", "https://www.facebook.com/reel/123456789"],
  ])("finds the Facebook video in %s", (link, url) => {
    expect(readVideoLink(link)).toEqual({ site: "facebook", url });
  });

  it("recognizes Instagram", () => {
    const url = "https://www.instagram.com/reel/DAbc123/";
    expect(readVideoLink(`${url}?igsh=xyz`)).toEqual({ site: "instagram", url });
  });

  it.each([
    ["http://vimeo.com/123", "https://vimeo.com/123", "vimeo.com"],
    ["https://www.facebook.com/share/v/1AbC/", "https://www.facebook.com/share/v/1AbC/", "Facebook"],
    ["https://facebook.com.evil.example/watch/?v=1", "https://facebook.com.evil.example/watch/?v=1", "facebook.com.evil.example"],
  ])("keeps %s as a plain link", (link, url, name) => {
    const source = readVideoLink(link)!;
    expect(source).toEqual({ site: "other", url });
    expect(siteName(source)).toBe(name);
  });

  it.each([
    "",
    "hello",
    "not a link",
    "https://www.youtube.com/@some.church",
    "https://www.youtube.com/playlist?list=PLabc",
    "https://www.youtube.com/watch?v=short",
    "https://facebook.com@evil.example/",
    "javascript:alert(1)",
  ])("rejects %s", (link) => {
    expect(readVideoLink(link)).toBeNull();
  });
});

it.each([
  ["https://www.facebook.com/share/v/1AbC/", true],
  ["https://fb.watch/abc/", true],
  ["https://www.facebook.com/some.church", false],
  ["https://example.com/share/v/1AbC/", false],
])("knows if %s is a Facebook share link", (link, expected) => {
  expect(isFacebookShareLink(link)).toBe(expected);
});

it.each(["https://youtu.be/aB3_-6789xY", "https://www.facebook.com/reel/1", "https://vimeo.com/1"])(
  "gets %s back from the database",
  (link) => {
    const source = readVideoLink(link)!;
    expect(sourceOf(videoColumns(source))).toEqual(source);
  },
);
