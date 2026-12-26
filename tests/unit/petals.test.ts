import { describe, expect, it } from "vitest";
import { fillPetals } from "../../apps/client/src/ultimate-fx/petals";

type Pt = { x: number; y: number };
/** Every shape `draw` fills, as its corners. */
function shapesOf(draw: (g: any) => void) {
  const shapes: Pt[][] = [],
    g: any = {
      fillPoints: (points: Pt[]) => (shapes.push(points), g),
      fillEllipse: (x: number, y: number, w: number, h: number, n: number) =>
        g.fillPoints(
          Array.from({ length: n }, (_, i) => ({
            x: x + (Math.cos((i * 2 * Math.PI) / n) * w) / 2,
            y: y + (Math.sin((i * 2 * Math.PI) / n) * h) / 2,
          })),
        ),
    };
  draw(g);
  return shapes;
}
const inside = (p: Pt, corners: Pt[]) =>
  corners.reduce((odd, a, i) => {
    const b = corners[(i + 1) % corners.length];
    return a.y > p.y !== b.y > p.y &&
      p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x
      ? !odd
      : odd;
  }, false);
/** Points all over a box `half` wide either way. */
const grid = (half: number, step: number) =>
  Array.from({ length: ((half * 2) / step) ** 2 }, (_, i): Pt => {
    const across = (half * 2) / step;
    return {
      x: -half + step * (i % across) + 0.013,
      y: -half + step * Math.floor(i / across) + 0.017,
    };
  });

describe("a ring of petals in one shape", () => {
  const at = { x: 0, y: 0 },
    petals = { count: 6, turn: 0.7, wide: 74, high: 60, r: 55 },
    middles = Array.from({ length: 6 }, (_, i) => ({
      x: Math.cos((i * Math.PI) / 3 + 0.7) * 74,
      y: Math.sin((i * Math.PI) / 3 + 0.7) * 60,
    }));

  it("covers what its petals cover, each spot once", () => {
    const shapes = shapesOf((g) => fillPetals(g, at, petals));
    for (const p of grid(140, 3)) {
      const near = Math.min(
          ...middles.map((m) => Math.hypot(p.x - m.x, p.y - m.y)),
        ),
        covers = shapes.filter((s) => inside(p, s)).length;
      // A hair of its rim is lost to straight sides; its middle is filled.
      if (near < petals.r * 0.97) expect(covers).toBe(1);
      if (near > petals.r && Math.hypot(p.x, p.y) > 30) expect(covers).toBe(0);
    }
  });

  it("is a round each where they don't meet", () => {
    const shapes = shapesOf((g) => fillPetals(g, at, { ...petals, r: 20 }));
    expect(shapes).toHaveLength(6);
    shapes.forEach((s, i) => expect(inside(middles[i], s)).toBe(true));
  });
});
