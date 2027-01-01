import { describe, expect, it } from "vitest";
import { handOversIn } from "../../scripts/series/continuity/handed";

/** A nut that a paw carries to the right, and lets go of in frame 5. */
const shot = (at: (i: number) => number | undefined) => ({
  shot: "45",
  frames: Array.from({ length: 10 }, (_, i) => {
    const x = at(i);
    return [
      {
        who: "nut",
        ...(x === undefined ? {} : { at: { x, y: 0, up: 0 } }),
        ...(i < 5 ? { heldBy: "cindrake" } : {}),
      },
    ];
  }),
});
const told = (at: (i: number) => number | undefined) =>
  handOversIn(shot(at)).map(({ frame, jumps, far }) => ({ frame, jumps, far }));

describe("a thing that a paw lets go of", () => {
  it("has jumped if it lies elsewhere at once", () => {
    expect(told((i) => (i < 5 ? 0 : 0.12))).toEqual([
      { frame: 5, jumps: true, far: 0.12 },
    ]);
  });
  it("may go on as far as its paw carried it", () => {
    expect(told((i) => 0.0625 * Math.min(i, 5))).toEqual([
      { frame: 5, jumps: false, far: 0.0625 },
    ]);
  });
  it("is named, not judged, where its place isn't known", () => {
    expect(told((i) => (i < 5 ? undefined : 0))).toEqual([
      { frame: 5, jumps: false, far: undefined },
    ]);
  });
});
