// Who watches somebody nearer to us looks at them, not along their own row
// (owner, 1 Jan: everybody who finds Fawnfare looked past it, to the middle).
import { describe, expect, it, vi } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import {
  finalFacing,
  finalGaze,
} from "../../apps/client/src/story/comic/comic-timing";

vi.mock("phaser", () => ({ default: {} }));

/** Pages with a crowd on the hall's farther rows, and whom it watches. */
const WATCHED = [
  ["c8.reveal", "everybody", "fawnfare"],
  ["c8.seed", "sat-down", "fawnfare"],
  ["c8.seed", "seven-names", "fawnfare"],
  ["c8.shy", "deep-breath", "fawnfare"],
] as const;
const panelOf = (comic: string, page: string) =>
  COMICS.find(({ id }) => id === comic)!.pages.find(({ id }) => id === page)!
    .panels[0];

describe("the crowd in the Roots' hall", () => {
  it.each(WATCHED)("%s, %s: all eyes on %s", (comic, page, whom) => {
    const { actors } = panelOf(comic, page);
    const at = actors.find(({ who }) => who === whom)!.spot;
    const crowd = actors.filter(
      (a) => a.layer === "mid" && a.spot.bottom > at.bottom,
    );
    expect(crowd.length).toBeGreaterThan(2);
    for (const a of crowd) {
      const gaze = finalGaze(a),
        side = at.x - a.spot.x;
      expect(finalFacing(a), a.who).toBe("down");
      expect(gaze, a.who).toMatch(/^(far-)?down/);
      if (Math.abs(side) > 3)
        expect(gaze, a.who).toMatch(side > 0 ? /right$/ : /left$/);
    }
  });
  it("nobody near turns from Fawnfare while its note is missing", () => {
    const { actors } = panelOf("c8.seed", "seven-names");
    const at = actors.find(({ who }) => who === "fawnfare")!.spot;
    for (const a of actors)
      if (a.who !== "fawnfare" && a.spot.bottom === at.bottom)
        expect(finalFacing(a), a.who).toBe(a.spot.x < at.x ? "right" : "left");
  });
  it("Cindrake tells Fawnfare that nobody snuffs anything, not us", () => {
    const cindrake = panelOf("c8.reveal", "dont-snuff").actors.find(
      ({ who }) => who === "cindrake",
    )!;
    expect(finalFacing(cindrake)).toBe("left");
    expect(finalGaze(cindrake)).toBeUndefined();
  });
});
