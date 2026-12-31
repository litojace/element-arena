import { describe, expect, it } from "vitest";
import { fishingLineZone } from "../../apps/client/src/plaza/plaza-fishing";
import {
  PLAZA_BUSHES,
  PLAZA_DECOR,
  PLAZA_DOCK,
  PLAZA_POND,
  plazaCollide,
  segmentDistance,
} from "../../packages/shared/src/plaza";

/** Half the widest clump at its feet, and the tallest (hub-art/gfx.ts reeds). */
const HALF = 22,
  TALL = 70;
/** The dock's posts reach this far under its deck (plaza-fishing.ts). */
const POSTS = 15;
/** Where each clump's feet are drawn (plaza-scene.ts: 4 px under its place). */
const reeds = PLAZA_DECOR.filter((d) => d.kind === "reeds").map((d) => ({
  ...d,
  foot: d.y + 4,
}));

describe("the pond's reeds", () => {
  it("stand whole in the shallows by the rim, where nobody can walk", () => {
    const P = PLAZA_POND;
    /** 1 on the water's edge, less inside it. */
    const out = (x: number, y: number) =>
      Math.hypot((x - P.x) / P.rx, (y - P.y) / P.ry);
    expect(reeds).toHaveLength(3);
    for (const { x, y, foot, seed } of reeds) {
      for (const side of [-HALF, HALF])
        expect(out(x + side, foot), `seed ${seed}`).toBeLessThan(1);
      expect(out(x, foot), `seed ${seed}`).toBeGreaterThan(0.75);
      const walker = { x, y };
      plazaCollide(walker);
      expect(walker, `seed ${seed}`).not.toEqual({ x, y });
    }
  });

  it("keep clear of the dock, its posts, the rod and the line", () => {
    const D = PLAZA_DOCK,
      { ax, ay, bx, by } = fishingLineZone(),
      tip = { x: ax, y: ay },
      bobber = { x: bx, y: by };
    for (const { x, foot, seed } of reeds) {
      const overDock =
        x + HALF > D.x0 &&
        x - HALF < D.x1 &&
        foot > D.y0 &&
        foot - TALL < D.y1 + POSTS;
      expect(overDock, `seed ${seed}`).toBe(false);
      // The whole height of the clump, up its middle.
      for (let h = 0; h <= TALL; h += 10)
        expect(
          Math.min(
            segmentDistance(x, foot - h, D.stand, tip),
            segmentDistance(x, foot - h, tip, bobber),
          ),
          `seed ${seed}, ${h} px up`,
        ).toBeGreaterThan(HALF);
    }
  });

  it("left the scenery by the path where it was when they moved", () => {
    const rose = PLAZA_BUSHES.find((b) => b.seed === 8);
    expect(rose).toMatchObject({ kind: "rose" });
    expect(Math.round(rose!.x)).toBe(1954);
    expect(Math.round(rose!.y)).toBe(1287);
  });
});
