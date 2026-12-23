/**
 * The finale with Reduce motion on: a picture that leaves its panel is
 * otherwise never there at all (timed-picture.ts), so each one a page is
 * about is seen before it goes (chapter 3's: story-c3-calm.test.ts).
 */
import { describe, expect, it } from "vitest";
import { FINALE_COMICS } from "../helpers/finale-comics";

/** Every picture that goes away in the finale, and whether it is seen first. */
const leaving = FINALE_COMICS.flatMap((comic) => comic.pages)
  .flatMap((page) => page.panels)
  .flatMap((panel) => panel.props ?? [])
  .flatMap((p) =>
    "picture" in p && p.until !== undefined
      ? [[p.picture, !!p.always] as const]
      : [],
  );

describe("the finale with Reduce motion on", () => {
  it("shows what a page is about before it goes", () => {
    expect(Object.fromEntries(leaving)).toEqual({
      // The glow down in the dark, until they shout at it.
      "roots-far-light": true,
      // Fawnfare's last bad dream, which Snoozaku eats.
      "gray-dream": true,
      // Pure effect: already seen on the page before.
      "dizzy-stars": false,
    });
  });
});
