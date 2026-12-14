import { describe, expect, it } from "vitest";
import { idYouTube } from "./video";

describe("idYouTube (T-043)", () => {
  it.each([
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ?si=abc",
    "https://m.youtube.com/watch?v=dQw4w9WgXcQ&t=10",
    "https://youtube.com/shorts/dQw4w9WgXcQ",
    "https://www.youtube.com/embed/dQw4w9WgXcQ",
  ])("acepta %s", (url) => expect(idYouTube(url)).toBe("dQw4w9WgXcQ"));

  it.each([
    "https://vimeo.com/123",
    "https://youtube.com/watch?v=corto",
    "no es url",
    "https://youtube.com.evil.cl/watch?v=dQw4w9WgXcQ",
  ])("rechaza %s", (url) => expect(idYouTube(url)).toBeNull());
});
