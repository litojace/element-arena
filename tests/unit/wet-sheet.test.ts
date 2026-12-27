import { describe, expect, it } from "vitest";
import { laneAt } from "../../apps/client/src/ultimate-fx/lane";
import {
  wetAt,
  wetHalf,
  wetSheet,
  wetSides,
} from "../../apps/client/src/ultimate-fx/wet-sheet";
import { drawnLayer } from "./drawn-layer";

type Shape = { alpha: number[]; x: number[]; y: number[] };
/** Records each triangle filled, with the alphas in force. */
function recorder() {
  const shapes: Shape[] = [];
  let alpha: number[] = [];
  const g: any = {
    // Not the game's own renderer: shapes come as Phaser's own triangles.
    scene: { sys: { game: { renderer: { type: 1 } } } },
    fillStyle: (_c: number, a: number) => ((alpha = [a]), g),
    fillGradientStyle: (...a: number[]) => ((alpha = a.slice(4)), g),
    fillTriangle: (...p: number[]) => {
      shapes.push({
        alpha,
        x: [p[0], p[2], p[4]],
        y: [p[1], p[3], p[5]],
      });
      return g;
    },
  };
  return { g, shapes };
}

describe("the wet floor behind the wave", () => {
  // Along x from (0, 0): x is how far along, y how far across.
  const lane = laneAt(0, 0, 0, 100),
    age = (along: number) => 1 - along / 600;

  it("is never negative or no number once dry", () => {
    expect(wetAt(1)).toBe(0);
    expect(wetAt(1 + 1e-12)).toBe(0);
    expect(wetAt(0)).toBe(1);
  });

  it("covers the lane from end to end once: where it comes in, then the rest", () => {
    const { g, shapes } = recorder();
    wetSheet({ scene: {}, floorSolid: g } as any, lane, 0x123456, 0, 600, age);
    expect(shapes, "two triangles each").toHaveLength(4);
    const [came, rest] = [shapes.slice(0, 2), shapes.slice(2)].map((piece) =>
      piece.flatMap((s) => s.x),
    );
    expect(Math.max(...came!)).toBeCloseTo(Math.min(...rest!));
    expect(Math.min(...shapes.flatMap((s) => s.x))).toBeCloseTo(0);
    expect(Math.max(...shapes.flatMap((s) => s.x))).toBeCloseTo(600);
  });

  it("is as wet at each corner as the floor is there, and comes in from none", () => {
    const { g, corners } = drawnLayer();
    wetSheet({ scene: {}, floorSolid: g } as any, lane, 0x123456, 0, 600, age);
    const drawn = corners();
    expect(drawn).toHaveLength(12);
    for (const { x: along, alpha } of drawn)
      expect(
        Math.abs(alpha - (along < 1 ? 0 : 0.34 * wetAt(age(along)))),
      ).toBeLessThan(1 / 255);
  });

  it("has its ragged sides out to each step's own width, from the sheet's edge", () => {
    const { g, shapes } = recorder(),
      half = wetHalf(lane, age(323), 0);
    wetSides(g, lane, 0x123456, 300, 346, [half, half - 3], age);
    const across = shapes.flatMap((s) => s.y.map(Math.abs));
    expect(Math.max(...across)).toBeCloseTo(half);
    expect(Math.min(...across)).toBeCloseTo(wetHalf(lane, age(300), 1));
    expect(shapes).toHaveLength(4);
    // No stair between two steps: each ends where the next one begins.
    const ends = shapes.flatMap((s) =>
      s.y.filter((_, i) => Math.abs(s.x[i]! - 346) < 0.01).map(Math.abs),
    );
    expect(Math.max(...ends)).toBeCloseTo(half - 3);
  });
});
