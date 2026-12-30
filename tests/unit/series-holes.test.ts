/** Holes in the picture at the cuts of a film (scripts/series/continuity). */
import { describe, expect, it } from "vitest";
import {
  holesIn,
  holeTold,
  shownIn,
  type FilmedShot,
  type View,
} from "../../scripts/series/continuity/holes";
import type { Standing } from "../../scripts/series/continuity/jumps";
import { sizeOf } from "../../scripts/series/continuity/sizes";

const stands = (who: string, x: number, y = 0): Standing => ({
  ...{ who, at: { x, y, up: 0 } },
});
/** A picture `wide` champion's heights wide, `x` in its middle. */
const view = (x: number, wide: number, place = "door"): View => ({
  place,
  lands: ({ x: at, up }) => ({
    x: 540 + ((at - x) * 1080) / wide,
    y: 1000 - (up * 1080) / wide,
    size: 1080 / wide,
  }),
});
const shot = (from: number, at: View, start: Standing[]): FilmedShot => ({
  ...{ shot: String(from), from, to: from + 2, start, end: start },
  views: { start: at, end: at },
});
const two = [stands("voltkit", 0), stands("pyranda", 1)];
const told = (...shots: FilmedShot[]) => holesIn(shots, sizeOf).map(holeTold);

describe("holes at a cut", () => {
  it("finds a place in the picture with nobody in it, and what would hold all", () => {
    const [hole] = holesIn(
      [shot(0, view(0.5, 2), two), shot(2, view(0, 2), two.slice(0, 1))],
      sizeOf,
    );
    expect(hole).toMatchObject({ who: "pyranda", from: "0", to: "2", at: 2 });
    expect(hole.across.from).toBeCloseTo(885.6);
    expect(hole.across.to).toBe(1080);
    // From -0.36 to 1.36: 1.72 wide, its middle at 0.5.
    expect(hole.whole.wider).toBeCloseTo(0.86);
    expect(hole.whole.aside).toBeCloseTo(270);
  });
  it("says where somebody was put to be out of the way", () =>
    expect(
      told(
        shot(0, view(0.5, 2), two),
        shot(2, view(0, 2), [two[0], stands("pyranda", 3)]),
      )[0],
    ).toContain("the film has it at 3.00, out of the picture"));
  it("lets a nearer camera leave somebody out", () =>
    expect(
      told(shot(0, view(0.5, 2), two), shot(2, view(0, 1), two.slice(0, 1))),
    ).toEqual([]));
  it("lets another place be empty, and still misses who was gone meanwhile", () => {
    const road = shot(2, view(0.5, 2, "road"), []);
    expect(told(shot(0, view(0.5, 2), two), road)).toEqual([]);
    expect(
      told(
        shot(0, view(0.5, 2), two),
        road,
        shot(4, view(0.5, 2), two.slice(1)),
      ),
    ).toEqual([
      expect.stringContaining("0 to 4, voltkit, last seen 2.0 s ago"),
    ]);
  });
  it("skips a shot about one thing alone, and small things", () => {
    const start = shot(0, view(0.5, 2), [...two, stands("bag", 0.5)]);
    expect(told(start, { ...shot(2, view(0.5, 2), []), alone: true })).toEqual(
      [],
    );
    expect(told(start, shot(2, view(0.5, 2), two))).toEqual([]);
  });
  it("tells who of those staged is in the picture", () =>
    expect(
      shownIn([...two, stands("mossloth", 9)], view(0.5, 2), sizeOf),
    ).toEqual(two));
});
