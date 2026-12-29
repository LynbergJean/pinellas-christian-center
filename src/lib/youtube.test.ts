import { describe, expect, it } from "vitest";
import { youtubeId } from "./youtube";

describe("youtubeId", () => {
  it.each([
    "https://www.youtube.com/watch?v=aB3_-6789xY",
    "https://m.youtube.com/watch?app=desktop&v=aB3_-6789xY&t=90s",
    "https://youtu.be/aB3_-6789xY?si=tracking",
    "https://www.youtube.com/live/aB3_-6789xY?feature=shared",
    "https://youtube.com/shorts/aB3_-6789xY",
    "https://www.youtube.com/embed/aB3_-6789xY",
    "  youtu.be/aB3_-6789xY ",
    "www.youtube.com/watch?v=aB3_-6789xY",
  ])("finds the video in %s", (link) => {
    expect(youtubeId(link)).toBe("aB3_-6789xY");
  });

  it.each([
    "",
    "not a link",
    "https://www.youtube.com/",
    "https://www.youtube.com/@some.church",
    "https://www.youtube.com/playlist?list=PLabc",
    "https://www.youtube.com/watch?v=short",
    "https://youtube.com.evil.example/watch?v=aB3_-6789xY",
    "https://vimeo.com/123456789",
    "javascript:alert(1)",
  ])("rejects %s", (link) => {
    expect(youtubeId(link)).toBeNull();
  });
});
