import { describe, expect, it } from "vitest";
import { swapsIn } from "../../scripts/series/continuity/order-swaps";
import {
  cutToPicture,
  type Corner,
} from "../../scripts/series/episodes/ep2/kitchen/cut-to-picture";

describe("who is behind and who before, in episode 2's kitchen", () => {
  const over = (behind: string, before: string, share = 0.2) => [
    { behind, before, share },
  ];
  it("names who comes before the other while the two touch", () => {
    expect(
      swapsIn([over("cindrake", "box"), over("box", "cindrake")]),
    ).toMatchObject([{ frame: 1, comes: "cindrake", past: "box" }]);
  });
  it("allows it once they were clear of each other", () => {
    expect(
      swapsIn([over("cindrake", "box"), [], over("box", "cindrake")]),
    ).toEqual([]);
    expect(
      swapsIn([over("cindrake", "box", 0.001), over("box", "cindrake")]),
    ).toEqual([]);
  });
  // (Shot 36: the chestnut's glow is behind Cindrake, its fire before.)
  it("allows a thing with a part on either side all along", () => {
    const both = [...over("nut", "cindrake"), ...over("cindrake", "nut")];
    expect(swapsIn([both, both, over("cindrake", "nut")])).toEqual([]);
    expect(swapsIn([over("cindrake", "nut"), both])).toHaveLength(1);
  });
});

describe("a long surface cut to the picture", () => {
  const near = 1e-4,
    // The bench: its far end in the picture, its near one at the lens.
    bench: Corner[] = [
      [-1, 0, 5, 5, 0],
      [900, 0, near, near, 1],
      [900, -900, near, near, 1],
      [-1, -1, 5, 5, 0],
    ];
  const places = (corners: readonly Corner[]) =>
    corners.map(([x, y, , w]) => [x / w, y / w]);
  it("leaves what is about the picture as it is", () => {
    const small: Corner[] = [
      [0, 0, 1, 1],
      [1, 0, 1, 1],
      [1, 1, 1, 1],
    ];
    expect(cutToPicture(small)).toBe(small);
  });
  it("has no corner far out of it, and keeps those that are in it", () => {
    const cut = cutToPicture(bench);
    expect(cut.length).toBeGreaterThan(3);
    for (const at of places(cut).flat())
      expect(Math.abs(at)).toBeLessThanOrEqual(3 + 1e-9);
    expect(cut).toContain(bench[0]);
    expect(cut).toContain(bench[3]);
  });
  it("drops one that is wholly out", () => {
    expect(cutToPicture(bench.map(([, y, z, w]) => [w * 9, y, z, w]))).toEqual(
      [],
    );
  });
});
