import type Phaser from "phaser";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { smoothstep } from "../../animation/fade-curves";
import { mix } from "../fx-timing";

/**
 * Tools the signature effects are drawn with (docs/signature-effects.md):
 * outlines, facets, drops. Tools only: no effect is one of these on its own.
 */
export type G = Phaser.GameObjects.Graphics;
export type Pt = { x: number; y: number };
export const TAU = Math.PI * 2;

/**
 * The effect's own space on the screen: `at` takes a point in effect units
 * round the spot on the floor under the fighter (y up is negative) and `u`
 * a length. A Look effect gets the feet line's origin, `fighterFeet` above
 * that floor.
 */
export interface Stage {
  x: number;
  floor: number;
  u: number;
  /** The fighter's own scale, whatever size the scene is drawn at. */
  sc: number;
  at: (p: Pt) => Pt;
}
export function stageAt(x: number, y: number, sc: number, size = 1): Stage {
  const floor = y + WORLD_ART.fighterFeet * sc,
    u = sc * size;
  return {
    x,
    floor,
    u,
    sc,
    at: (p) => ({ x: x + p.x * u, y: floor + p.y * u }),
  };
}

/** A thing's own space: turned by `a` (clockwise), its middle at `o`. */
export const turned =
  (o: Pt, a: number, size = 1) =>
  (x: number, y: number): Pt => ({
    x: o.x + (x * Math.cos(a) - y * Math.sin(a)) * size,
    y: o.y + (x * Math.sin(a) + y * Math.cos(a)) * size,
  });

/** A point `k` (0 to 1) of the way along the smooth line through `line`. */
export function curveAt(line: Pt[], k: number): Pt {
  const n = line.length - 1,
    f = Math.min(n - 1e-6, Math.max(0, k) * n),
    i = Math.floor(f),
    p = (j: number) => line[Math.max(0, Math.min(n, j))];
  return between(p(i - 1), p(i), p(i + 1), p(i + 2), f - i);
}
/** `u` of the way from `b` to `c`, coming from `a` and going on to `d`. */
function between(a: Pt, b: Pt, c: Pt, d: Pt, u: number): Pt {
  const axis = (q: "x" | "y") =>
    0.5 *
    (2 * b[q] +
      (c[q] - a[q]) * u +
      (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u +
      (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3);
  return { x: axis("x"), y: axis("y") };
}
/** The closed outline through `pts` with its corners rounded away. */
export function roundOff(pts: Pt[], per = 4): Pt[] {
  const p = (j: number) => pts[(j + pts.length) % pts.length];
  return pts.flatMap((_, i) =>
    Array.from({ length: per }, (_, j) =>
      between(p(i - 1), p(i), p(i + 1), p(i + 2), j / per),
    ),
  );
}
/** A limb along `line`, `half(k)` wide to each side: its outline. */
export function limb(line: Pt[], half: (k: number) => number, n = 12): Pt[] {
  const cut = Array.from({ length: n + 1 }, (_, i) => {
      const k = i / n,
        p = curveAt(line, k),
        a = curveAt(line, k - 0.02),
        b = curveAt(line, k + 0.02),
        l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
        w = half(k);
      return { p, nx: ((b.y - a.y) / l) * w, ny: (-(b.x - a.x) / l) * w };
    }),
    side = (way: number) =>
      cut.map((c) => ({ x: c.p.x + c.nx * way, y: c.p.y + c.ny * way }));
  return [...side(1), ...side(-1).reverse()];
}

/** The outline of a line drawn `half(k)` wide to each side, `k` along it. */
export function ribbon(pts: Pt[], half: (k: number) => number): Pt[] {
  const last = pts.length - 1,
    side = (way: number) =>
      pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)],
          b = pts[Math.min(last, i + 1)],
          l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
          w = half(i / last) * way;
        return {
          x: p.x + ((b.y - a.y) / l) * w,
          y: p.y - ((b.x - a.x) / l) * w,
        };
      });
  return [...side(1), ...side(-1).reverse()];
}
/** A line `wide` that runs out to a point at both ends, over `ends` of it. */
export const tapered = (pts: Pt[], wide: number, ends = 0.14): Pt[] =>
  ribbon(pts, (k) => (wide / 2) * smoothstep(0, ends, Math.min(k, 1 - k)));

/**
 * The same line with fewer corners: leaves out each point that lies within
 * `off` of the straight line past it. Sample a curve finely enough for its
 * points and notches, then draw only the corners it needs.
 */
export function fewer(pts: Pt[], off: number): Pt[] {
  if (pts.length < 3) return pts;
  const kept = [pts[0]];
  let from = 0;
  for (let i = 2; i < pts.length; i++) {
    const a = pts[from],
      dx = pts[i].x - a.x,
      dy = pts[i].y - a.y,
      far = off * Math.hypot(dx, dy);
    for (let j = from + 1; j < i; j++) {
      const p = pts[j],
        // Past either end of the stretch, a point is a turn back, not on it.
        on = (p.x - a.x) * dx + (p.y - a.y) * dy;
      if (
        Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) <= far &&
        on >= 0 &&
        on <= dx * dx + dy * dy
      )
        continue;
      kept.push(pts[i - 1]);
      from = i - 1;
      break;
    }
  }
  kept.push(pts[pts.length - 1]);
  return kept;
}

/** The same stage drawn `size` as big round `o`: how a thing leaves for the
 *  distance, or into another. */
export const sized = (s: Stage, o: Pt, size: number): Stage => ({
  ...s,
  u: s.u * size,
  at: (p) => s.at({ x: mix(o.x, p.x, size), y: mix(o.y, p.y, size) }),
});

/** A solid shape with its ink outline round it, `line` wide outside it. */
export function solidShape(
  g: G,
  pts: Pt[],
  fill: number,
  ink: number,
  line: number,
  alpha = 1,
) {
  g.lineStyle(line * 2, ink, alpha).strokePoints(pts, true, true);
  g.fillStyle(fill, alpha).fillPoints(pts, true);
}

/**
 * A cut four-pointed star, long points up and down: ink round it, each
 * point a lit and a shaded facet, as light falls from the upper left.
 */
export function cutStar(
  g: G,
  x: number,
  y: number,
  r: number,
  tones: { ink: number; lit: number; shade: number },
  alpha: number,
  /** How far it has rolled over, in radians. */
  turn = 0,
) {
  if (alpha <= 0 || r <= 0) return;
  const point = (i: number, k = 1): Pt => {
    const a = (i * TAU) / 8 - Math.PI / 2 + turn,
      d = (i % 2 ? 0.26 : i % 4 ? 0.74 : 1) * r * k;
    return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d };
  };
  const all = Array.from({ length: 8 }, (_, i) => point(i));
  g.fillStyle(tones.ink, alpha).fillPoints(
    all.map((_, i) => {
      const p = point(i),
        l = Math.hypot(p.x - x, p.y - y) || 1,
        out = Math.min(2.2, r * 0.2);
      return {
        x: p.x + ((p.x - x) / l) * out,
        y: p.y + ((p.y - y) / l) * out,
      };
    }),
    true,
  );
  g.fillStyle(tones.lit, alpha).fillPoints(all, true);
  // Each long point's far side is in shade.
  g.fillStyle(tones.shade, alpha);
  for (const i of [0, 2, 4, 6]) {
    const tip = all[i],
      side = all[(i + 1) % 8];
    g.fillTriangle(x, y, tip.x, tip.y, side.x, side.y);
  }
}

/**
 * Light (or dusk) lying on the floor at (x, y) in effect units, `w` wide:
 * strongest in the middle, no edge. `steps` layers share `alpha`.
 */
export function softPool(
  g: G,
  s: Stage,
  { x, y, w, flat }: { x: number; y: number; w: number; flat: number },
  color: number,
  alpha: number,
  steps = 11,
) {
  if (alpha <= 0) return;
  const p = s.at({ x, y });
  g.fillStyle(color, alpha / steps);
  for (let i = 0; i < steps; i++) {
    const wide = w * s.u * (1 - i / (steps + 1));
    // As many corners as its size needs: a small ring needs few.
    g.fillEllipse(
      p.x,
      p.y,
      wide,
      wide * flat,
      Math.round(Math.max(12, Math.min(24, 8 + 0.08 * wide))),
    );
  }
}

/** The colour of shade on a floor, whatever stands on it. */
const SHADE = 0x17132b;
/**
 * Where a heavy thing meets the floor: a dark, tight shadow under a foot `w`
 * wide that ends at `y`, showing a little past it. A soft pool alone is
 * darkest in its middle, which the thing hides, so the thing seems to hang.
 */
export function contactShadow(
  g: G,
  s: Stage,
  { x, y, w }: { x: number; y: number; w: number },
  alpha: number,
) {
  if (alpha <= 0 || w <= 0) return;
  const p = s.at({ x, y: y + 1 });
  for (const [k, share] of [
    [1.3, 0.16],
    [1.14, 0.24],
    [0.98, 0.32],
  ])
    g.fillStyle(SHADE, share * alpha).fillEllipse(
      p.x,
      p.y,
      w * k * s.u,
      (5 + w * 0.13) * k * s.u,
      22,
    );
}

/**
 * A round spot with as many corners as its size needs. The game cuts every
 * shape into triangles each frame, and its own circle has 100 corners even
 * for a star 2 px wide.
 */
export const disc = (g: G, x: number, y: number, r: number) =>
  g.fillEllipse(
    x,
    y,
    r * 2,
    r * 2,
    Math.round(Math.min(30, 7 + 0.9 * Math.abs(r))),
  );

/** Points along an ellipse round `c`, from angle `a0` to `a1`. */
export const arc = (
  c: Pt,
  w: number,
  h: number,
  a0: number,
  a1: number,
  n = 10,
): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return { x: c.x + Math.cos(a) * w, y: c.y + Math.sin(a) * h };
  });

/** The part of a closed shape above the level line at `y` on the screen. */
export function above(pts: Pt[], y: number): Pt[] {
  // Most frames nothing is cut, and this runs for every piece drawn.
  if (pts.every((p) => p.y <= y)) return pts;
  return pts.flatMap((p, i) => {
    const q = pts[(i + 1) % pts.length],
      cross = { x: p.x + ((q.x - p.x) * (y - p.y)) / (q.y - p.y || 1), y };
    if (p.y <= y) return q.y <= y ? [p] : [p, cross];
    return q.y <= y ? [cross] : [];
  });
}
/**
 * A pen for a thing that stands in water, ink or cloud up to `y` on the
 * screen: what is under the surface isn't drawn.
 */
export function outOf(g: G, y: number) {
  const fill = (pts: Pt[], tone: number, alpha = 1) => {
    const seen = above(pts, y);
    if (seen.length > 2) g.fillStyle(tone, alpha).fillPoints(seen, true);
  };
  return {
    fill,
    solid: (pts: Pt[], tone: number, ink: number, line: number) => {
      const seen = above(pts, y);
      if (seen.length > 2) solidShape(g, seen, tone, ink, line);
    },
    line: (pts: Pt[], wide: number, tone: number, alpha = 1) => {
      const seen = pts.filter((p) => p.y <= y);
      if (seen.length > 1) g.lineStyle(wide, tone, alpha).strokePoints(seen);
    },
    spot: (p: Pt, r: number, tone: number, alpha = 1) =>
      fill(
        Array.from({ length: 14 }, (_, i) => ({
          x: p.x + Math.cos((i * TAU) / 14) * r,
          y: p.y + Math.sin((i * TAU) / 14) * r,
        })),
        tone,
        alpha,
      ),
    seen: (p: Pt) => p.y <= y,
  };
}
export type Pen = ReturnType<typeof outOf>;

/**
 * A closed billowing outline round (0, 0), as a cloud's: a few broad swells
 * `rough` of the radius deep, round puffs along them. `roll` moves both.
 */
export function billow(
  rx: number,
  ry: number,
  seed: number,
  {
    n = 44,
    puffs = 5,
    rough = 0.14,
    roll = 0,
  }: { n?: number; puffs?: number; rough?: number; roll?: number } = {},
): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU,
      swell =
        Math.sin(a * 2 + seed * 5 + roll) +
        0.7 * Math.sin(a * 3 + seed * 11 - roll * 0.6),
      // Half waves an odd number of times round would leave a step.
      puff = Math.abs(Math.sin(a * puffs + seed * 3 + roll * 0.8)),
      r = 0.9 + rough * swell + 0.16 * puff;
    return { x: Math.cos(a) * rx * r, y: Math.sin(a) * ry * r };
  });
}
