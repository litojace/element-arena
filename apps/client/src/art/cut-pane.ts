/**
 * One pane of the Sun Atrium's sunburst window, cut like a gem: a bevel all
 * round, and diamonds inside it. Geometry only, so the fight's window
 * (story/keepers/prismell-window.ts) and the comic's painted hall
 * (story/comic/scenery/paint/sun-atrium-window.ts) are the same glass.
 */
import { type Point, type Quad, facingSun } from "./cut-facets";

/** One facet: its corners, how far each half faces the light (-1 to 1). */
export interface PaneFacet {
  at: Quad;
  facing: readonly [number, number];
  /** How far its inner edge is from the hub (0–1). */
  far: number;
}
export interface PaneCut {
  /** The pane's left and right sides, as angles round the hub. */
  from: number;
  to: number;
  /** Its near and far edges, from the hub. */
  inner: number;
  outer: number;
  /** Where a point at an angle and a distance from the hub lies. */
  point(angle: number, r: number): Point;
  /**
   * Where the cuts run, across and out (0–1). The first and last strips are
   * the bevel; the cells between make diamonds, two by two.
   */
  across: readonly number[];
  out: readonly number[];
}

export function cutPane(o: PaneCut): PaneFacet[] {
  const { across, out } = o,
    lastA = across.length - 2,
    lastR = out.length - 2;
  const angle = (k: number) => o.from + (o.to - o.from) * k;
  const middle = angle(0.5),
    up: Point = [Math.cos(middle), Math.sin(middle)],
    right: Point = [-up[1], up[0]];
  /** Glass leaning `x` to the pane's right and `y` out from the hub. */
  const leaning = (x: number, y: number) =>
    facingSun(right[0] * x + up[0] * y, right[1] * x + up[1] * y);
  const at = (a: number, r: number) =>
    o.point(angle(across[a]!), o.inner + (o.outer - o.inner) * out[r]!);
  const facets: PaneFacet[] = [];
  const add = (r: number, quad: Quad, facing: PaneFacet["facing"]) =>
    facets.push({ at: quad, facing, far: out[r]! });
  for (let r = 0; r <= lastR; r++)
    for (let a = 0; a <= lastA; a++) {
      const [p, q, s, t]: Quad = [
        at(a, r),
        at(a + 1, r),
        at(a + 1, r + 1),
        at(a, r + 1),
      ];
      const x = a === 0 ? -1 : a === lastA ? 1 : 0,
        y = r === 0 ? -1 : r === lastR ? 1 : 0;
      if (x || y) {
        // The bevel: the top and the foot run the pane's whole width.
        const facing = leaning(y ? 0 : x, y) * 0.85;
        add(r, [p, q, s, t], [facing, facing]);
        continue;
      }
      // A quarter of a diamond, split along its edge: the diamond's own side
      // leans away from its middle, the corner outside it lies flat.
      const left = a % 2 === 1,
        near = r % 2 === 1;
      const side = leaning(left ? -0.7 : 0.7, near ? -0.7 : 0.7) * 0.75,
        flat = -0.12;
      if (left === near)
        add(r, [q, s, t, p], left ? [side, flat] : [flat, side]);
      else add(r, [p, q, s, t], left ? [side, flat] : [flat, side]);
    }
  return facets;
}
