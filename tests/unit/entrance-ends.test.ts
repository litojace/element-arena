import { describe, expect, it } from "vitest";
import { DRAWN_ENTRANCES } from "../../apps/client/src/skins/collection-fx";
import type { G, Pt } from "../../apps/client/src/skins/signature/shapes";

/**
 * Seen large in the Lobby, a thing's own ends show: a line cut square, a ring
 * that doesn't meet, a flat foot, a point through a wall
 * (docs/signature-effects.md).
 */
interface Mark {
  kind: "fill" | "line";
  pts: Pt[];
  wide: number;
  tone: number;
  /** A line joined all the way round, its last corner like the others. */
  whole: boolean;
}
function marksOf(id: string, t: number): Mark[] {
  const marks: Mark[] = [];
  let wide = 0,
    tone = 0;
  const g: G = new Proxy({} as never, {
    get:
      (_t, name: string) => (first: never, second?: never, third?: boolean) => {
        if (name === "fillStyle") tone = first;
        if (name === "lineStyle") [wide, tone] = [first, second!];
        if (name === "fillPoints" || name === "strokePoints")
          marks.push({
            kind: name === "fillPoints" ? "fill" : "line",
            pts: first,
            wide,
            tone,
            whole: !!second && !!third,
          });
        return g;
      },
  });
  DRAWN_ENTRANCES[id].draw(g, 0, 0, 1, t, g, 0.4, false);
  return marks;
}
const across = (pts: Pt[]) =>
  Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x));

/** Where Rainbow's twinkles still shine at `t`, and its loose end. */
function twinklesOf(t: number): { tips: Pt[]; band: Pt } {
  const tips: Pt[] = [];
  let shown = 0,
    band: Pt = { x: 0, y: 0 };
  const g: G = new Proxy({} as never, {
    get:
      (_t, name: string) =>
      (...a: number[]) => {
        if (name === "fillStyle") shown = a[1];
        // A twinkle is four triangles; the first two stand on its middle.
        if (name === "fillTriangle" && shown > 0.1 && a[1] === a[3])
          tips.push({ x: (a[0] + a[2]) / 2, y: a[1] });
        const pts = a[0] as unknown as Pt[];
        if (name === "fillPoints" && pts.length === 82) band = pts[0];
        return g;
      },
  });
  DRAWN_ENTRANCES["rainbow-entrance"].draw(g, 0, 0, 1, t);
  return { tips, band };
}

describe("an entrance's ends, seen large", () => {
  it("Rainbow's loose end narrows to a point as it rolls up", () => {
    const bands = marksOf("rainbow-entrance", 1.7).filter(
      (m) => m.kind === "fill" && m.pts.length === 82,
    );
    // Six bands and a rim, all from one point.
    expect(bands).toHaveLength(7);
    for (const { pts } of bands) {
      expect(pts[0].x).toBeCloseTo(bands[0].pts[0].x, 5);
      expect(pts[0].y).toBeCloseTo(pts[81].y, 5);
    }
  });
  it("Rainbow's twinkles go out before its loose end passes them", () => {
    const steps = Array.from({ length: 41 }, (_, i) => 1.46 + i / 100),
      seen = steps.flatMap((t) => {
        const { tips, band } = twinklesOf(t);
        return tips.map((p) => ({
          t: t.toFixed(2),
          away: Math.hypot(p.x - band.x, p.y - band.y),
        }));
      });
    expect(seen.length).toBeGreaterThan(10);
    expect(seen.filter(({ away }) => away < 14)).toEqual([]);
  });
  it("the paper boat's waves run out to points, with no square ends", () => {
    const open = marksOf("season-tide-entrance", 1.2).filter(
      (m) => m.kind === "line" && !m.whole && across(m.pts) > 120,
    );
    expect(open).toEqual([]);
  });
  it("the star tunnel's gold hoop is joined all the way round", () => {
    const hoops = marksOf("galaxy-entrance", 0.62).filter(
      (m) => m.kind === "line" && m.pts.length === 32,
    );
    expect(hoops).toHaveLength(3);
    for (const { pts, whole } of hoops) {
      expect(whole).toBe(true);
      expect(
        Math.hypot(pts[0].x - pts[31].x, pts[0].y - pts[31].y),
      ).toBeGreaterThan(1);
    }
  });
  it("the bonfire's flames stand on a round foot", () => {
    // Its outline: the widest of the shapes with a point in each tongue.
    const flame = marksOf("season-ember-entrance", 1.23)
      .filter((m) => m.pts.length > 60)
      .sort((a, b) => across(b.pts) - across(a.pts))[0].pts;
    const low = Math.max(...flame.map((p) => p.y)),
      foot = flame.filter((p) => p.y > low - 0.5);
    expect(across(foot)).toBeLessThan(across(flame) * 0.5);
  });
  it("no star in the popcorn tub sticks out through its wall", () => {
    // In the tub: 24 wide to each side at its rim, its middle at 84.
    for (const t of [1.1, 1.3, 1.5])
      for (const { pts } of marksOf("season-astral-entrance", t).filter(
        (m) => m.kind === "fill" && m.pts.length === 8,
      )) {
        const middle =
            (Math.min(...pts.map((p) => p.y)) +
              Math.max(...pts.map((p) => p.y))) /
            2,
          at = pts.reduce((sum, p) => sum + p.x, 0) / 8;
        // Lying in it, below its rim's far edge.
        if (Math.abs(at - 84) > 24 || middle < -23 || middle > -8) continue;
        for (const p of pts) expect(Math.abs(p.x - 84)).toBeLessThan(26);
      }
  });
});
