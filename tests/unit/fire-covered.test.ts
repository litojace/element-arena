import { describe, expect, it } from "vitest";
import {
  burntPath,
  walked,
  type BurntSpot,
} from "../../apps/client/src/ultimate-fx/burnt-path";
import { lavaFloor } from "../../apps/client/src/ultimate-fx/lava-floor";
import { SQ, onDisc } from "../../apps/client/src/ultimate-fx/solids";
import { rounded, thinned } from "../../apps/client/src/ultimate-fx/rounded";
import { hash } from "../../apps/client/src/fx-kits";

type Pt = { x: number; y: number };
/** A layer that keeps each shape filled on it in one tone, and its colour. */
function paper() {
  const shapes: { color: number; points: Pt[] }[] = [];
  let color = 0,
    oneTone = true;
  const g: any = {
    fillStyle: (c: number) => ((color = c), (oneTone = true), g),
    fillGradientStyle: () => ((oneTone = false), g),
    fillPoints: (points: Pt[]) => {
      if (oneTone) shapes.push({ color, points });
      return g;
    },
    save: () => g,
    restore: () => g,
    translateCanvas: () => g,
    scaleCanvas: () => g,
  };
  return { g, shapes };
}
function inside({ x, y }: Pt, points: Pt[]) {
  let is = false;
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    if (
      p.y > y !== q.y > y &&
      x < p.x + ((q.x - p.x) * (y - p.y)) / (q.y - p.y)
    )
      is = !is;
  });
  return is;
}
const area = (points: Pt[]) =>
  Math.abs(
    points.reduce((sum, p, i) => {
      const q = points[(i + 1) % points.length];
      return sum + p.x * q.y - q.x * p.y;
    }, 0) / 2,
  );
type Shapes = ReturnType<typeof paper>["shapes"];
const covered = (shapes: Shapes) =>
  shapes.reduce((sum, { points }) => sum + area(points), 0);
/** The colour on top at each spot of a grid over (-w, -h) to (w, h). */
function seen(shapes: Shapes, w: number, h: number) {
  const colours: (number | undefined)[] = [];
  for (let x = -w + 0.37; x < w; x += 2.3)
    for (let y = -h + 0.41; y < h; y += 2.7)
      colours.push(shapes.findLast((s) => inside({ x, y }, s.points))?.color);
  return colours;
}
/** So nearly solid that it looks it, but drawn tone over tone. */
const ALMOST = 1 - 1e-9;

describe("melted floor", () => {
  const tallness = (at?: typeof onDisc) => {
    const { g, shapes } = paper(),
      fx = { floorSolid: g, lavish: true };
    lavaFloor(fx as any, 0, 0, 90, 1, ALMOST, 3, at && { round: at });
    const all = shapes[0].points,
      across = (of: "x" | "y") =>
        Math.max(...all.map((p) => p[of])) - Math.min(...all.map((p) => p[of]));
    return across("y") / across("x");
  };
  it("is as high as wide where it fills what burns, as the hit is", () => {
    expect(tallness()).toBeGreaterThan(0.95);
  });
  it("lies flat as a hole", () => {
    expect(tallness(onDisc) / tallness()).toBeCloseTo(SQ, 1);
  });
});

describe("fire that isn't painted under other fire", () => {
  it.each([1, 0.6, 0.2, 0])("shows the same lava, %d hot", (hot) => {
    for (const seed of [3, 11, 40]) {
      const draw = (alpha: number) => {
        const { g, shapes } = paper(),
          fx = { floorSolid: g, lavish: true };
        lavaFloor(fx as any, 0, 0, 90, hot, alpha, seed);
        return shapes;
      };
      const [solid, laid] = [draw(1), draw(ALMOST)];
      expect(seen(solid, 95, 60)).toEqual(seen(laid, 95, 60));
      expect(covered(solid)).toBeLessThan(covered(laid) * 0.85);
    }
  });
});

describe("an outline without the points nobody misses", () => {
  /** How far `p` is from the outline's nearest side. */
  const off = (p: Pt, outline: Pt[]) =>
    Math.min(
      ...outline.map((a, i) => {
        const b = outline[(i + 1) % outline.length],
          long = (b.x - a.x) ** 2 + (b.y - a.y) ** 2,
          k = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / long,
          t = Math.max(0, Math.min(1, k));
        return Math.hypot(
          p.x - a.x - (b.x - a.x) * t,
          p.y - a.y - (b.y - a.y) * t,
        );
      }),
    );
  it("stays as near to every point as it says, with fewer of them", () => {
    let points = 0,
      left = 0;
    for (let seed = 0; seed < 20; seed++) {
      const corners = Array.from({ length: 11 }, (_, i) => {
          const a = (i / 11) * Math.PI * 2,
            r = 30 * (0.55 + 0.75 * hash(seed * 31 + i * 3.7));
          return { x: r * Math.cos(a), y: r * 0.6 * Math.sin(a) };
        }),
        whole = rounded(corners),
        less = thinned(whole, 0.2);
      points += whole.length;
      left += less.length;
      for (const p of whole) expect(off(p, less)).toBeLessThanOrEqual(0.2001);
    }
    expect(left).toBeLessThan(points * 0.8);
  });
  it("keeps a triangle", () => {
    const three = [
      { x: 0, y: 0 },
      { x: 9, y: 0 },
      { x: 0, y: 9 },
    ];
    expect(thinned(three, 0.2)).toEqual(three);
  });
});

describe("the burns a pillar leaves", () => {
  // The middle of its soot and two edges that glow, for six tears of each of
  // two sizes.
  const all = (1 + 2) * 6 * 2;
  /** The edges drawn by a pillar that burns `spots` spots in a row. */
  function edgesOf(spots: number, id: number) {
    const { g, shapes } = paper(),
      fx: any = { floorSolid: g, time: 5000 },
      path: BurntSpot[] = [];
    for (let i = 0; i < spots; i++) {
      walked(path, { id, x: i * 50, y: 0, radius: 90 } as any, fx.time);
      burntPath(fx, path, 90, id);
      fx.time += 200;
    }
    return new Set(shapes.map((s) => s.points)).size;
  }
  it.each([1, 7, 23, 104])("use every tear within six spots (%d)", (id) => {
    expect(edgesOf(6, id)).toBe(all);
  });
  it("are never torn anew after that, however far it walks", () => {
    expect(edgesOf(400, 7)).toBe(all);
  });
});
