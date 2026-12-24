import { describe, expect, it } from "vitest";
import {
  BLADE_LENGTH,
  crescentBlade,
} from "../../apps/client/src/skins/crescent-blade";

/** Goldmend's Shadow blade (goldmend-fx.ts) is a crescent on the floor. */
const RADIUS = 48;
/** Flat on the page, so an angle and a radius can be read back. */
const at = (angle: number, radius: number) => ({
  x: Math.cos(angle) * radius,
  y: Math.sin(angle) * radius,
});
const sweep = Array.from(
  { length: 40 },
  (_, i) => -Math.PI / 2 + (i / 39) * Math.PI * 2,
);

describe("the crescent blade", () => {
  it("is pointed at its head and its tail, and deepest near its head", () => {
    // Head and tail on the near half: every crescent is whole.
    for (const { points } of crescentBlade(2.5, BLADE_LENGTH, RADIUS, at)) {
      const half = points.length / 2;
      const depths = Array.from({ length: half }, (_, i) => {
        const out = points[i],
          into = points[points.length - 1 - i];
        return Math.hypot(out.x - into.x, out.y - into.y);
      });
      expect(depths[0]).toBeCloseTo(0, 6);
      expect(depths.at(-1)).toBeCloseTo(0, 6);
      const belly = depths.indexOf(Math.max(...depths));
      expect(belly).toBeGreaterThan(0);
      expect(belly).toBeLessThan(half / 2);
    }
  });

  it("puts only its near part in front of the fighter, all the way round", () => {
    for (const head of sweep)
      for (const piece of crescentBlade(head, BLADE_LENGTH, RADIUS, at))
        for (const { y } of piece.points)
          if (piece.front) expect(y).toBeGreaterThan(-1e-6);
          else expect(y).toBeLessThan(1e-6);
  });

  it("is nothing until it has a length", () =>
    expect(crescentBlade(0, 0, RADIUS, at)).toEqual([]));

  it("stays a whole shape with its head right at a side point", () => {
    for (const head of [0, Math.PI, 1e-9, Math.PI + 1e-9])
      for (const { points } of crescentBlade(head, BLADE_LENGTH, RADIUS, at))
        for (const p of points) expect(Number.isFinite(p.x + p.y)).toBe(true);
  });
});
