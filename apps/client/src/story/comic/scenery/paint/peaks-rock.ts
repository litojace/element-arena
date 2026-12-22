/**
 * Candlewax Peaks' rock (chapter 6): benches of basalt columns, an ash
 * path along each top, steps cut through them, boulders and obsidian. The
 * Sky Terrace's own cliff and field, seen from the road.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  rng,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { PEAKS, aired, peaksShade, type PeaksLight } from "./peaks-light";

type Pt = readonly [number, number];

/** A line through `pts` by x, smoothed between them. */
export function along(pts: readonly Pt[], x: number) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1],
      [bx, by] = pts[i];
    if (x <= bx) {
      const t = (x - ax) / (bx - ax || 1);
      return ay + (by - ay) * t * t * (3 - 2 * t);
    }
  }
  return pts[pts.length - 1][1];
}

/** A bench of the slope: an ash path on a wall of columns. */
export interface Bench {
  /** The front edge of its top, left to right. */
  edge: readonly Pt[];
  /** How much of its top shows above the edge, and how tall its wall is. */
  top: number;
  wall: number;
  /** One column's width. */
  col: number;
  seed: number;
  far?: number;
  /** Warm light thrown up on the wall's foot (lava, a lit street), 0 to 1. */
  glow?: number;
}

/** Column number, and how far across it, at x: slivers beside stout ones. */
export function columnAt(x: number, width: number, seed: number) {
  const cell = Math.floor(x / width);
  const joint = (k: number) => (k + (hash01(k, seed) - 0.5) * 0.86) * width;
  const own =
    x < joint(cell) ? cell - 1 : x >= joint(cell + 1) ? cell + 1 : cell;
  const a = joint(own),
    b = joint(own + 1);
  return { id: own, u: (x - a) / (b - a), w: b - a, a };
}

/**
 * Basalt columns per texel: each a prism of a lit, a front and a shaded
 * face, some standing forward of the rest, a few cracked across part of
 * their width.
 */
export function columnsAt(
  x: number,
  y: number,
  o: { width: number; seed: number; head: number; foot: number; glow?: number },
  light: PeaksLight,
  far: number,
): RGB {
  const { id, u, w } = columnAt(x, o.width, o.seed);
  const own = hash01(id, o.seed + 1);
  const down = clamp01((y - o.head) / Math.max(1, o.foot - o.head));
  const west = 0.26 + own * 0.12,
    east = 0.7 + own * 0.1;
  let k = u < west ? 0.26 : u > east ? -0.42 : -0.06;
  k += (own - 0.5) * 0.34;
  // Whole stretches of the wall stand forward, or back in their own shade.
  k += (fbm(x / (o.width * 6), y / 260, o.seed + 6, 2) - 0.5) * 0.7;
  k += (fbm(x / 9, y / 20, o.seed + 2, 4) - 0.5) * 0.62;
  // A crack across at no set height, in one column of three; slanted, and
  // gone before it reaches the other side.
  const from = hash01(id, o.seed + 7),
    reach = 0.45 + hash01(id, o.seed + 8) * 0.5;
  const high =
    o.head + (o.foot - o.head) * (0.18 + hash01(id, o.seed + 9) * 0.6);
  const off = y - high - (u - 0.5) * w * (from - 0.16) * 1.6;
  if (from < 0.33 && (from < 0.16 ? u : 1 - u) < reach && Math.abs(off) < 1)
    k -= 0.4;
  // The joint between two columns.
  const near = Math.min(u, 1 - u) * w;
  if (near < Math.max(0.9, o.width * 0.05)) k -= 0.6;
  k -= down * 0.26;
  let col = aired(light, PEAKS.basalt, k, far);
  const g = (o.glow ?? 0) * down ** 1.6;
  if (g > 0) col = mix(col, PEAKS.lavaDeep, g * (u > east ? 0.2 : 0.42));
  return col;
}

/**
 * A column's head stands a little over or under the edge; one in five has
 * broken off lower, on a slant.
 */
const headOf = (x: number, b: Bench) => {
  const { id, u, w } = columnAt(x, b.col, b.seed);
  const own = hash01(id, b.seed + 4);
  const level = (own - 0.5) * b.col * 0.36;
  if (own < 0.8) return level;
  return (
    level +
    b.col * (own - 0.8) * 3 +
    (u - 0.5) * w * (hash01(id, b.seed + 5) - 0.5) * 1.3
  );
};

/** A bench: its wall of columns, its ash top, the broken ones at its foot. */
export function bench(c: Ctx, b: Bench, light: PeaksLight) {
  const { edge, top, wall, seed, far = 0 } = b;
  const x0 = edge[0][0],
    x1 = edge[edge.length - 1][0];
  const lip = (x: number) => along(edge, x) + headOf(x, b);
  // The back of its top: rounder than its front, closed at both ends.
  const back = (x: number) => {
    const u = (x - x0) / (x1 - x0);
    return along(edge, x) - top * Math.sin(Math.PI * clamp01(u)) ** 0.35;
  };
  const walk = (f: (x: number) => number, dx = 3) => {
    const pts: [number, number][] = [];
    for (let x = x0; x < x1; x += dx) pts.push([x, f(x)]);
    pts.push([x1, f(x1)]);
    return pts;
  };
  const face = () => {
    const l = walk(lip, 1.5);
    trace(c, [
      ...l,
      [x1, along(edge, x1) + wall],
      ...[
        ...walk(
          (x) =>
            along(edge, x) +
            wall +
            (fbm(x / 60, 3, seed, 2) - 0.5) * wall * 0.16,
          12,
        ),
      ].reverse(),
      [x0, along(edge, x0) + wall],
    ]);
  };
  const ys = edge.map(([, y]) => y);
  const yTop = Math.min(...ys) - b.col,
    yFoot = Math.max(...ys) + wall * 1.15;
  face();
  grain(c, { x: x0, y: yTop, w: x1 - x0, h: yFoot - yTop }, 1.5, (x, y) => {
    const e = along(edge, x);
    return [
      ...columnsAt(
        x,
        y,
        { width: b.col, seed, head: e, foot: e + wall, glow: b.glow },
        light,
        far,
      ),
      255,
    ];
  });
  face();
  ink(c, 1.6, 0.42 * (1 - far));
  // The top: packed ash, paler where feet go, drifted dark at the back.
  const land = () => trace(c, [...walk(back), ...walk(lip, 1.5).reverse()]);
  land();
  grain(
    c,
    { x: x0, y: yTop - top, w: x1 - x0, h: yFoot - wall - yTop + top + b.col },
    2,
    (x, y) => {
      const e = along(edge, x);
      const v = clamp01((e - y) / Math.max(1, top));
      const n = fbm(x / 70, y / 9, seed + 7, 4);
      const k =
        0.2 -
        v * 0.42 +
        (n - 0.5) * 0.8 +
        (valueNoise(x / 2.4, y / 2, seed + 8) - 0.5) * 0.16;
      return [...aired(light, PEAKS.ash, k, far), 255];
    },
  );
  land();
  ink(c, 1.4, 0.3 * (1 - far));
  // The heads' lit lip, column by column.
  c.beginPath();
  walk(lip, 1.5).forEach(([x, y], i) =>
    i ? c.lineTo(x, y + 1.6) : c.moveTo(x, y + 1.6),
  );
  c.lineWidth = pen(2.6);
  c.strokeStyle = css(aired(light, PEAKS.ashLit, 0.5, far), 0.75);
  c.stroke();
}

/** A flight of steps seen from in front: its top, its foot, its widths. */
export interface Flight {
  x: number;
  top: number;
  foot: number;
  w0: number;
  w1: number;
  n: number;
  seed: number;
  far?: number;
}
/** How much of each step's height on the picture is its tread. */
export const TREAD = 0.4;

/** A point `t` of the way down a flight: its middle, height, half width. */
export const downFlight = (
  { x, top, foot, w0, w1 }: Flight,
  t: number,
): [number, number, number] => [
  x,
  top + (foot - top) * t,
  (w0 + (w1 - w0) * t) / 2,
];

/** Basalt steps, widening on their way down. */
export function steps(c: Ctx, f: Flight, light: PeaksLight) {
  const { n, seed, far = 0 } = f;
  const at = (t: number) => downFlight(f, t);
  const [ax, ay, ah] = at(0),
    [bx, by, bh] = at(1);
  // The cut they lie in: dark either side.
  peaksShade(
    c,
    (s) => {
      trace(s, [
        [ax - ah - 5, ay],
        [ax + ah + 5, ay],
        [bx + bh + 6, by],
        [bx - bh - 6, by],
      ]);
      s.fill();
    },
    0.6 * (1 - far),
    4,
  );
  for (let i = 0; i < n; i++) {
    const [x, y, h] = at(i / n),
      [x2, y2, h2] = at((i + 1) / n);
    const tread = (y2 - y) * TREAD;
    const own = (hash01(i, seed) - 0.5) * 0.26;
    trace(c, [
      [x - h, y],
      [x + h, y],
      [x2 + h2, y + tread],
      [x2 - h2, y + tread],
    ]);
    c.fillStyle = css(aired(light, PEAKS.ash, 0.02 + own, far));
    c.fill();
    trace(c, [
      [x2 - h2, y + tread],
      [x2 + h2, y + tread],
      [x2 + h2, y2],
      [x2 - h2, y2],
    ]);
    c.fillStyle = css(aired(light, PEAKS.basalt, -0.04 + own, far));
    c.fill();
    c.beginPath();
    c.moveTo(x2 - h2, y + tread);
    c.lineTo(x2 + h2, y + tread);
    ink(c, 1.3, 0.4 * (1 - far));
  }
  trace(c, [
    [ax - ah, ay],
    [ax + ah, ay],
    [bx + bh, by],
    [bx - bh, by],
  ]);
  ink(c, 1.6, 0.5 * (1 - far));
}

/** A lump of basalt: facets by which way each turns, ash on its crown. */
export function boulder(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  light: PeaksLight,
  far = 0,
) {
  const r = rng(seed);
  const n = 7 + Math.floor(r() * 3);
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.PI + (i / (n - 1)) * Math.PI;
    const d = s * (0.78 + r() * 0.34);
    pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.72]);
  }
  pts[0][1] = pts[n - 1][1] = y;
  if (s > 8)
    peaksShade(
      c,
      (g) => {
        g.beginPath();
        g.ellipse(x + s * 0.35, y, s * 1.25, s * 0.16, 0, 0, Math.PI * 2);
        g.fill();
      },
      0.45 * (1 - far),
      s * 0.1,
    );
  const crest: Pt = [x - s * 0.12, y - s * 0.4];
  for (let i = 0; i < n; i++) {
    const a = pts[i],
      b = pts[(i + 1) % n];
    const mx = (a[0] + b[0]) / 2 - crest[0],
      my = (a[1] + b[1]) / 2 - crest[1];
    const lit = -(mx * 0.8 + my * 0.7) / (Math.hypot(mx, my) || 1);
    trace(c, [a, b, crest]);
    c.fillStyle = css(
      aired(light, PEAKS.basalt, lit * 0.5 + (r() - 0.5) * 0.12, far),
    );
    c.fill();
    c.lineWidth = pen(1);
    c.strokeStyle = css(aired(light, PEAKS.basalt, lit * 0.5, far));
    c.stroke();
  }
  trace(c, pts);
  ink(c, Math.min(2.2, 1 + s / 40), 0.7 * (1 - far));
}

/** A cluster of obsidian spires, glassy, each with its bright edge. */
export function obsidian(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  light: PeaksLight,
  far = 0,
) {
  const r = rng(seed);
  const blades = Array.from({ length: 4 + Math.floor(r() * 2) }, (_, i) => {
    const out = (i / 3.5 - 0.5) * 2;
    return {
      out,
      h: s * (1 - Math.abs(out) * 0.5) * (0.75 + r() * 0.35),
      w: s * (0.09 + r() * 0.05),
    };
  }).sort((a, b) => a.h - b.h || a.out - b.out);
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + s * 0.2, y, s * 0.62, s * 0.07, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.5 * (1 - far),
    s * 0.03,
  );
  for (const { out, h, w } of [...blades].reverse()) {
    const bx = x + out * s * 0.26,
      tip: Pt = [bx + out * h * 0.24, y - h];
    trace(c, [[bx - w, y], tip, [bx + w * 0.2, y]]);
    c.fillStyle = css(aired(light, PEAKS.glassLit, 0.2, far));
    c.fill();
    trace(c, [[bx + w * 0.2, y], tip, [bx + w, y]]);
    c.fillStyle = css(aired(light, PEAKS.glass, -0.3, far));
    c.fill();
    c.beginPath();
    c.moveTo(bx - w * 0.55, y - h * 0.12);
    c.lineTo(tip[0] - w * 0.12, tip[1] + h * 0.16);
    c.lineWidth = pen(1.4);
    c.strokeStyle = css(aired(light, [236, 214, 236], 0.3, far), 0.7);
    c.stroke();
    trace(c, [[bx - w, y], tip, [bx + w, y]]);
    ink(c, 1.8, 0.75 * (1 - far));
  }
  // Broken rock where they come out of the ground.
  for (let i = 0; i < 6; i++)
    boulder(
      c,
      x + (i / 5 - 0.5) * s * 0.92,
      y + s * (0.03 + r() * 0.03),
      s * (0.09 + r() * 0.08),
      seed * 31 + i,
      light,
      far,
    );
}
