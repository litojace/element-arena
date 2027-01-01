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
const WATCHED = [["c8.reveal", "everybody", "fawnfare"]] as const;

describe("the crowd in the Roots' hall", () => {
  it.each(WATCHED)("%s, %s: all eyes on %s", (comic, page, whom) => {
    const { actors } = COMICS.find(({ id }) => id === comic)!.pages.find(
      ({ id }) => id === page,
    )!.panels[0];
    const at = actors.find(({ who }) => who === whom)!.spot;
    const crowd = actors.filter(
      (a) => a.layer === "mid" && a.spot.bottom > at.bottom,
    );
    expect(crowd.length).toBeGreaterThan(2);
    for (const a of crowd) {
      const gaze = finalGaze(a),
        side = at.x - a.spot.x;
      expect(finalFacing(a), a.who).toBe("down");
      expect(gaze, a.who).toMatch(/^down/);
      if (Math.abs(side) > 3)
        expect(gaze, a.who).toBe(side > 0 ? "down-right" : "down-left");
    }
  });
});
