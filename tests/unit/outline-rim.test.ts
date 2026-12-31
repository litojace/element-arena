import { describe, expect, it } from "vitest";
import { fillRim } from "../../apps/client/src/graphics-list/outline-rim";

type Pt = { x: number; y: number };
/** The quads it fills, as corners: what a renderer that isn't ours is given. */
function rimOf(points: Pt[], width: number) {
  let outline: Pt[] = [];
  const g: any = {
    scene: { sys: { game: { renderer: { type: 1 } } } },
    fillPoints: (pts: Pt[]) => ((outline = pts), g),
  };
  fillRim(g, points, width);
  const n = outline.length / 2;
  return { outer: outline.slice(0, n), inner: outline.slice(n).reverse() };
}
/** How far a point is from the outline's own line. */
const offLine = (p: Pt, points: Pt[]) =>
  Math.min(
    ...points.map((a, i) => {
      const b = points[(i + 1) % points.length],
        dx = b.x - a.x,
        dy = b.y - a.y,
        k = Math.max(
          0,
          Math.min(
            1,
            ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy),
          ),
        );
      return Math.hypot(p.x - a.x - dx * k, p.y - a.y - dy * k);
    }),
  );
const inside = (p: Pt, points: Pt[]) =>
  points.reduce((odd, a, i) => {
    const b = points[(i + 1) % points.length];
    return a.y > p.y !== b.y > p.y &&
      p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x
      ? !odd
      : odd;
  }, false);

const SQUARE = [
    { x: 0, y: 0 },
    { x: 20, y: 0 },
    { x: 20, y: 20 },
    { x: 0, y: 20 },
  ],
  SPIKE = [
    { x: -6, y: 0 },
    { x: 0, y: 3 },
    { x: 6, y: 0 },
    { x: 1, y: -60 },
  ],
  NOTCHED = [
    { x: 20, y: 0 },
    { x: 4, y: 8 },
    { x: -14, y: 5 },
    { x: -9, y: 0 },
    { x: -13, y: -6 },
    { x: 4, y: -8 },
  ];

describe("the rim of an outline", () => {
  for (const [name, points] of Object.entries({ SQUARE, SPIKE, NOTCHED }))
    for (const way of ["one way", "the other"])
      it(`lies outside ${name}, half its width out, given ${way} round`, () => {
        const pts = way === "one way" ? points : [...points].reverse(),
          { outer, inner } = rimOf(pts, 4);
        expect(outer.length).toBeGreaterThan(points.length);
        // Its inner edge is the outline itself: no gap to what fills it.
        for (const p of inner) expect(points).toContainEqual(p);
        for (const p of points) expect(inner).toContainEqual(p);
        for (const p of outer) {
          expect(inside(p, points)).toBe(false);
          expect(offLine(p, points)).toBeGreaterThan(1.99);
          expect(offLine(p, points)).toBeLessThan(2.6);
        }
        // It closes.
        expect(outer.at(-1)!.x).toBeCloseTo(outer[0].x, 6);
        expect(outer.at(-1)!.y).toBeCloseTo(outer[0].y, 6);
      });

  it("cuts a sharp corner off as a stroke does", () => {
    const { outer } = rimOf(SPIKE, 4),
      top = Math.min(...outer.map((p) => p.y));
    expect(top).toBeGreaterThan(-60.5);
  });

  it("has nothing to draw round fewer than three points", () => {
    expect(rimOf(SQUARE.slice(0, 2), 4).outer).toEqual([]);
  });
});
