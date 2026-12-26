/**
 * The trail's road, painted along the layout's bends (trail-layout.ts) in
 * its place's own material (RoadLook), with a soft line where it meets the
 * land. The game draws the walked line and the dots still ahead over it, on
 * the same bends.
 */
import {
  css,
  fbm,
  grain,
  ink,
  rng,
  type Ctx,
  type RGB,
} from "../../../comic/scenery/paint/brush";
import { pointOn, type RoadBend } from "../trail-layout";
import { depthScale } from "./trail-camera";
import { TRAIL_H } from "./trail-frame";
import { roadHalf } from "./trail-placement";

type P = readonly [number, number];

/** What a place's road is made of (vale/road-look.ts). */
export interface RoadLook {
  base: RGB;
  /** Its shade on the ground below. */
  shade: RGB;
  /** How far its edges wander, in painting units. */
  wear: number;
  /**
   * A built road's side, seen below its near edge: its colour from the
   * start, then each next one from where the road's material changes.
   */
  side?: { deep: number; colours: readonly { from: number; colour: RGB }[] };
  /** The colour at (x, y), `s` of the way across: -1 north edge, 1 south. */
  at(s: number, x: number, y: number): RGB;
  /** One small thing lying on it, `size` big. */
  litter(c: Ctx, x: number, y: number, size: number, seed: number): void;
}

/** The road's centre line, sampled every few units, in painting units. */
export function roadLine(bends: readonly RoadBend[]): P[] {
  const out: P[] = [];
  for (const bend of bends)
    for (let i = 0; i < 24; i++) {
      const [x, y] = pointOn(bend, i / 24);
      out.push([x * TRAIL_H, y * TRAIL_H]);
    }
  const last = bends[bends.length - 1];
  if (last) out.push([last[3][0] * TRAIL_H, last[3][1] * TRAIL_H]);
  return out;
}

/** Each sample's unit normal (pointing down the screen side). */
function normals(line: readonly P[]): P[] {
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(line.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    return [-dy / len, dx / len] as const;
  });
}

/**
 * Half the road's width at each sample: narrower as it recedes (the
 * camera's depth, trail-camera.ts), and, at a Keeper's end, widening into
 * the paved approach over its last stretch.
 */
function halves(line: readonly P[], widenEnd: boolean) {
  return line.map(([, y], i) => {
    const u = i / Math.max(1, line.length - 1);
    const widen = widenEnd ? 1 + 0.5 * Math.max(0, (u - 0.9) / 0.1) ** 2 : 1;
    return roadHalf(y) * widen;
  });
}

/** The road's outline: its two worn edges, never ruled lines. */
function outline(
  c: Ctx,
  line: readonly P[],
  n: readonly P[],
  half: readonly number[],
  wander: number,
) {
  const side = (i: number, s: number) => {
    const [x, y] = line[i];
    const wear = (fbm(x / 70, s * 9, 3, 3) - 0.5) * wander * depthScale(y);
    const h = half[i] + wear;
    return [x + n[i][0] * h * s, y + n[i][1] * h * s] as const;
  };
  c.beginPath();
  line.forEach((_, i) => {
    const [x, y] = side(i, -1);
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  });
  for (let i = line.length - 1; i >= 0; i--) c.lineTo(...side(i, 1));
  c.closePath();
}

/**
 * Where (x, y) lies across the road: -1 at its north edge, 0 down its
 * middle, 1 at its south edge (beyond ±1 off it).
 */
function across(
  line: readonly P[],
  n: readonly P[],
  half: readonly number[],
  x: number,
  y: number,
) {
  let best = Infinity;
  let at = 0;
  // The line runs left to right: look near x only.
  for (let i = 0; i < line.length; i++) {
    const [px, py] = line[i];
    if (Math.abs(px - x) > half[i] * 3) continue;
    const d = Math.hypot(px - x, py - y);
    if (d < best) {
      best = d;
      at = ((x - px) * n[i][0] + (y - py) * n[i][1]) / half[i];
    }
  }
  return at;
}

export function road(
  c: Ctx,
  bends: readonly RoadBend[],
  width: number,
  look: RoadLook,
  widenEnd = false,
) {
  const line = roadLine(bends);
  const n = normals(line);
  const half = halves(line, widenEnd);
  // Its shade on the ground below, then its side, then its top.
  const deep = look.side?.deep ?? 0;
  outline(c, line, n, half, look.wear);
  c.save();
  c.translate(0, 5 + deep);
  c.fillStyle = css(look.shade, 0.3);
  c.fill();
  c.restore();
  if (look.side) {
    c.save();
    c.translate(0, look.side.deep);
    for (const { from, colour } of look.side.colours) {
      c.save();
      c.beginPath();
      c.rect(from, 0, width - from, TRAIL_H * 2);
      c.clip();
      outline(c, line, n, half, look.wear);
      c.fillStyle = css(colour);
      c.fill();
      c.restore();
    }
    outline(c, line, n, half, look.wear);
    ink(c, 1.4, 0.5);
    c.restore();
  }
  outline(c, line, n, half, look.wear);
  c.fillStyle = css(look.base);
  c.fill();
  const ys = line.map(([, y]) => y);
  const most = Math.max(...half);
  const top = Math.min(...ys) - most * 2;
  const foot = Math.max(...ys) + most * 2;
  outline(c, line, n, half, look.wear);
  grain(c, { x: 0, y: top, w: width, h: foot - top }, 1.5, (x, y) => {
    const col = look.at(across(line, n, half, x, y), x, y);
    return [...col, 255] as [number, number, number, number];
  });
  outline(c, line, n, half, look.wear);
  ink(c, 1.4, 0.28);
  // What lies on it, a few to a stretch.
  const r = rng(17);
  for (let i = 0; i < line.length; i += 3) {
    if (r() < 0.45) continue;
    const [x, y] = line[i];
    const off = (r() - 0.5) * half[i] * 1.6;
    look.litter(
      c,
      x + n[i][0] * off,
      y + n[i][1] * off,
      (1.6 + r() * 3) * depthScale(y),
      400 + i,
    );
  }
  return line;
}
