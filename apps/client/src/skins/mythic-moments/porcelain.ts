import { easeOut, hash, mix, span } from "../fx-timing";
import { TAU, type G, type Pt, type Stage } from "../signature/shapes";

/** Goldmend's stuff: glazed porcelain, and the gold that mends it. */
export const PORCELAIN = { ink: 0x29324a, white: 0xfbfaf6, shade: 0xc9d0e0, gilt: 0xf0c85a, giltDark: 0x94691c, spark: 0xfff6c8 };
/** The element's light in the seams. */
export interface GoldTone {
  light: number;
  hot: number;
}
/** One piece of a broken thing: its outline when whole, and which side of
 *  the light it lies on (0 lit, 1 in shade). */
export interface Shard {
  pts: Pt[];
  mid: Pt;
  dark: number;
}
const middle = (pts: Pt[]): Pt => ({
  x: pts.reduce((a, p) => a + p.x, 0) / pts.length,
  y: pts.reduce((a, p) => a + p.y, 0) / pts.length,
});
export const shardOf = (pts: Pt[], dark = 0): Shard => ({ pts, mid: middle(pts), dark });

/** A shard on its way: moved by `off`, turned, at its size `k`. */
export function shardPts(p: Shard, off: Pt, turn = 0, k = 1): Pt[] {
  const c = Math.cos(turn) * k,
    s = Math.sin(turn) * k;
  return p.pts.map((q) => {
    const x = q.x - p.mid.x,
      y = q.y - p.mid.y;
    return { x: p.mid.x + off.x + x * c - y * s, y: p.mid.y + off.y + x * s + y * c };
  });
}
/** A glazed shard: ink round it, white, shaded away from the light. */
export function drawShard(g: G, s: Stage, pts: Pt[], dark: number, plain: boolean, line = 1.5) {
  const on = pts.map((p) => s.at(p));
  g.lineStyle(line * 2 * s.u, PORCELAIN.ink).strokePoints(on, true, true);
  g.fillStyle(PORCELAIN.white).fillPoints(on, true);
  if (dark > 0) g.fillStyle(PORCELAIN.shade, dark).fillPoints(on, true);
  if (plain) return;
  // The glaze catches the light along its upper left.
  const m = middle(on);
  g.lineStyle(1.2 * s.u, 0xffffff, 0.9).strokePoints(
    on.filter((p) => p.x + p.y < m.x + m.y).map((p) => ({ x: mix(p.x, m.x, 0.22), y: mix(p.y, m.y, 0.22) })),
  );
}
/** Gold runs along the seams, `k` of the way; its light round it at first. */
export function goldSeams(g: G, s: Stage, seams: Pt[][], k: number, glow: number, tone: GoldTone, wide = 1) {
  if (k <= 0) return;
  const run = seams.map((l) => {
    const upTo = k * (l.length - 1);
    return l.flatMap((p, i) => {
      if (i <= upTo) return [s.at(p)];
      if (i - 1 >= upTo) return [];
      const q = upTo - (i - 1);
      return [s.at({ x: mix(l[i - 1].x, p.x, q), y: mix(l[i - 1].y, p.y, q) })];
    });
  });
  const pass = (w: number, color: number, a: number) => {
    g.lineStyle(w * wide * s.u, color, a);
    for (const l of run) if (l.length > 1) g.strokePoints(l);
  };
  if (glow > 0) pass(10, tone.light, 0.4 * glow);
  pass(4.6, PORCELAIN.giltDark, 1);
  pass(2.9, PORCELAIN.gilt, 1);
  pass(1.1, PORCELAIN.spark, 0.9);
}

/** A round thing broken in pieces: radius 1 round (0, 0). */
export function brokenRound(n: number, seed: number) {
  const point = (a: number, r: number): Pt => ({ x: Math.cos(a) * r, y: Math.sin(a) * r }),
    angle = (i: number, j: number) => ((i + 0.34 * (hash(seed + i % n + j * 40) - 0.5)) / n) * TAU,
    inner = Array.from({ length: n }, (_, i) => point(angle(i, 0), 0.36 + 0.16 * hash(seed + i + 80))),
    bend = Array.from({ length: n }, (_, i) => point(angle(i, 1), 0.7)),
    rimAt = (i: number) => angle(i % n, 2) + Math.floor(i / n) * TAU,
    pieces: Shard[] = inner.map((p, i) => {
      const j = (i + 1) % n,
        arc = Array.from({ length: 7 }, (_, q) => point(mix(rimAt(i), rimAt(i + 1), q / 6), 1)),
        pts = [p, bend[i], ...arc, bend[j], inner[j]],
        m = middle(pts);
      return shardOf(pts, Math.max(0, Math.min(1, 0.35 + (m.x + m.y) * 0.5)));
    }),
    half = Math.floor(n / 2),
    a = inner.slice(0, half + 1),
    b = [...inner.slice(half), inner[0]];
  pieces.push(shardOf(a, 0.35), shardOf(b, 0.12));
  const seams = [
    ...inner.map((p, i) => [p, bend[i], point(rimAt(i), 1)]),
    [...inner, inner[0]],
    [inner[0], { x: 0.05, y: -0.04 }, inner[half]],
  ];
  return { pieces, seams };
}
/** How far piece `i` of `n` has come in, from `a` to `b` seconds. */
export const cameIn = (t: number, i: number, n: number, a: number, b: number) => {
  const each = (b - a) * 0.55;
  return easeOut(span(t, a + ((b - a - each) * i) / n, a + ((b - a - each) * i) / n + each));
};
/** A paved ring of `n` broken tiles, from `hole` out to 1. */
export function brokenRing(n: number, seed: number, hole: number) {
  const point = (a: number, r: number): Pt => ({ x: Math.cos(a) * r, y: Math.sin(a) * r }),
    angle = (i: number, j: number) => ((i + 0.5 * (hash(seed + (i % n) + j * 40) - 0.5)) / n) * TAU,
    cut = (i: number) => [0, 1, 2].map((j) => point(angle(i, j), mix(hole, 1, j / 2))),
    arc = (i: number, j: number, r: number) => Array.from({ length: 7 }, (_, q) => point(mix(angle(i, j), angle(i + 1, j), q / 6), r)),
    pieces = Array.from({ length: n }, (_, i) => {
      const pts = [...arc(i, 0, hole), cut(i + 1)[1], ...arc(i, 2, 1).reverse(), cut(i)[1]],
        m = middle(pts);
      return shardOf(pts, Math.max(0, Math.min(1, 0.35 + (m.x + m.y) * 0.4)));
    });
  return { pieces, seams: Array.from({ length: n }, (_, i) => cut(i)) };
}
