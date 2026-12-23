/**
 * You don't vanish from a scene. A page in the same place as the one before
 * keeps you there, or a reader asks where you went, while the others stay and
 * talk to you. A page that leaves you out on purpose is listed with its
 * reason. A chapter joins by its start in HELD.
 */
import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";

const HELD = ["ch4."];

const WITHOUT_YOU: Record<string, string> = {
  "ch4.nest/get-out": "Snoozaku alone, close, talking in its sleep",
  "ch4.morning/try-this": "the offer, close: Astrabun and Snoozaku",
  "ch4.morning/just-nice": "the offer, close: Astrabun and Snoozaku",
};

/** Its pages without you, in a place where you were already seen. */
function goneFrom(comic: Comic) {
  const gone: string[] = [];
  let place: string | undefined;
  let seen = false;
  for (const page of comic.pages)
    for (const { backdrop, actors } of page.panels) {
      const here = actors.some((a) => a.who === "you");
      if (backdrop !== place) seen = false;
      if (seen && !here) gone.push(`${comic.id}/${page.id}`);
      place = backdrop;
      seen ||= here;
    }
  return gone;
}

describe("a story comic keeps you in the scene", () => {
  it("leaves you out only where it means to", () => {
    const held = COMICS.filter((c) => HELD.some((h) => c.id.startsWith(h)));
    expect(held.length).toBeGreaterThan(0);
    expect(held.flatMap(goneFrom).sort()).toEqual(
      Object.keys(WITHOUT_YOU).sort(),
    );
  });
});
