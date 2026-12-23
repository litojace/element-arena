/**
 * The shape of a floating stone (heights-stones.ts draws it): its top's
 * outline, the rock hanging under it, and whether a spot is on its turf.
 * Pure: the painters and the tests ask the same outline.
 */
import { clamp01, fbm, hash01 } from "./brush";
import type { Stone } from "./heights-stones";

type P = [number, number];

/** Points round a stone's top; many more for a `whole` one: no corner. */
const EDGE = 44;
const FINE = 220;
const edgeOf = (s: Stone) => (s.whole ? FINE : EDGE);

/** An ellipse's `v`, pushed out toward its box (`full`, see Stone). */
const bent = (v: number, full = 1) => Math.sign(v) * Math.abs(v) ** full;

/** Its east half's outline at angle `a`, straight and then round (`cap`). */
function capped(s: Stone, cap: number, a: number): P {
  const straight = s.rx - cap,
    // About a quarter ellipse's length.
    round = (cap + s.ry) * 0.8;
  const from = (Math.abs(a) / (Math.PI / 2)) * (straight + round);
  if (from > round) return [straight - (from - round), Math.sign(a) * s.ry];
  const b = (from / round) * (Math.PI / 2);
  return [straight + Math.cos(b) * cap, Math.sign(a) * Math.sin(b) * s.ry];
}

/** The top's outline: an ellipse worn uneven, from its east end round. */
export function topRim(s: Stone): P[] {
  const n = edgeOf(s);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2,
      [u, v] = [Math.cos(a), Math.sin(a)];
    if (s.cap && u > 1e-9)
      return cappedRim(s, s.cap, a > Math.PI ? a - Math.PI * 2 : a);
    const k = RIM + wear(s, u, v);
    return [s.x + bent(u, s.full) * s.rx * k, s.y + bent(v, s.full) * s.ry * k];
  });
}

/** How far inside its box a rim runs, on average, and how unevenly. */
const RIM = 0.95;
const wear = (s: Stone, u: number, v: number) =>
  (fbm(u * 2 + 5, v * 2, s.seed, 3) - 0.5) * 0.22;

/** A capped half's rim, worn by its depth: by its length, its tip kinks. */
function cappedRim(s: Stone, cap: number, a: number): P {
  const [dx, dy] = capped(s, cap, a);
  const w = wear(s, dx / s.rx, dy / s.ry);
  return [s.x + dx * RIM + w * s.ry * (dx / s.rx), s.y + dy * (RIM + w)];
}

/** The front half of the rim, from the left end to the right. */
export function frontRim(s: Stone): P[] {
  return topRim(s)
    .slice(0, edgeOf(s) / 2 + 1)
    .reverse();
}

/** The lowest that `line` comes at `x`, or nothing where it doesn't reach. */
export function lowestAt(line: readonly P[], x: number): number | undefined {
  let low: number | undefined;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1],
      [bx, by] = line[i];
    if (x < Math.min(ax, bx) || x > Math.max(ax, bx)) continue;
    const y =
      ax === bx ? Math.max(ay, by) : ay + ((by - ay) * (x - ax)) / (bx - ax);
    if (low === undefined || y > low) low = y;
  }
  return low;
}

/** Whether (x, y) is on the stone's turf, `inside` units or more from its rim. */
export function onTurf(s: Stone, x: number, y: number, inside = 0) {
  const rim = topRim(s);
  let within = false;
  for (let i = 0, j = rim.length - 1; i < rim.length; j = i++) {
    const [ax, ay] = rim[i],
      [bx, by] = rim[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax)
      within = !within;
    const t = clamp01(
      ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) /
        ((bx - ax) ** 2 + (by - ay) ** 2 || 1),
    );
    if (Math.hypot(ax + (bx - ax) * t - x, ay + (by - ay) * t - y) < inside)
      return false;
  }
  return within;
}

/** How far the rock hangs at `t` across the stone (0..1): roots of rock,
 *  none past its `depth` (the clouds there hide every point). */
export function hang(s: Stone, t: number) {
  const body = Math.sin(Math.PI * clamp01(t)) ** (s.whole ? 0.5 : 0.75);
  const spike = Math.abs(((t * 6.3 + hash01(s.seed) * 2) % 1) - 0.5) * 2;
  const n = fbm(t * 7, 2, s.seed + 3, 3);
  return (
    s.depth * body * Math.min(1, 0.42 + 0.4 * n + 0.42 * spike * (0.5 + n))
  );
}

/** The rock's lower edge, from its east end to its west. */
export function rockFoot(s: Stone, front: readonly P[]): P[] {
  const x0 = front[0][0],
    x1 = front[front.length - 1][0];
  const N = s.whole ? 120 : 60;
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = (N - i) / N;
    // It draws in under the lip, then hangs.
    const x =
      s.x + (x0 + (x1 - x0) * t - s.x) * (0.985 - 0.1 * Math.sin(Math.PI * t));
    const lip = s.whole
      ? lowestAt(front, x)
      : front[Math.round(t * (front.length - 1))][1];
    return [x, (lip ?? s.y) + 4 + hang(s, t)];
  });
}

/** How much rock there is under the lip at `x`, below `lip`. */
export const rockUnder = (foot: readonly P[], x: number, lip: number) =>
  Math.max(0, (lowestAt(foot, x) ?? lip) - lip);
