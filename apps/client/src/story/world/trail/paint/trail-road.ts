/**
 * The trail's road, painted along the layout's bends (trail-layout.ts) in
 * the Vale road's materials (story/comic/scenery/paint/vale-ground.ts):
 * packed sand worn paler down the middle, two cart ruts, grit, pebbles, a
 * soft line where it meets the grass. The game draws the walked line and
 * the dots still ahead over it, on the same bends.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  rng,
  tone,
  valueNoise,
  type Ctx,
} from "../../../comic/scenery/paint/brush";
import { VALE } from "../../../comic/scenery/paint/palette";
import { pebble } from "../../../comic/scenery/paint/vale-props";
import { pointOn, type RoadBend } from "../trail-layout";
import { TRAIL_H } from "./trail-frame";

/** The road's width in painting units. */
export const ROAD_W = 50;

type P = readonly [number, number];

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

/** The road's outline: its two worn edges, never ruled lines. */
function outline(c: Ctx, line: readonly P[], n: readonly P[]) {
  const side = (i: number, s: number) => {
    const [x, y] = line[i];
    const wear = (fbm(x / 70, s * 9, 3, 3) - 0.5) * 12;
    const half = ROAD_W / 2 + wear;
    return [x + n[i][0] * half * s, y + n[i][1] * half * s] as const;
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

/** How far (x, y) is from the line, and on which side (+ below). */
function across(line: readonly P[], n: readonly P[], x: number, y: number) {
  let best = Infinity;
  let signed = 0;
  // The line runs left to right: look near x only.
  for (let i = 0; i < line.length; i++) {
    const [px, py] = line[i];
    if (Math.abs(px - x) > ROAD_W * 1.5) continue;
    const d = Math.hypot(px - x, py - y);
    if (d < best) {
      best = d;
      signed = (x - px) * n[i][0] + (y - py) * n[i][1];
    }
  }
  return signed;
}

export function road(c: Ctx, bends: readonly RoadBend[], width: number) {
  const line = roadLine(bends);
  const n = normals(line);
  // Its shade on the grass below, then the sand.
  outline(c, line, n);
  c.save();
  c.translate(0, 5);
  c.fillStyle = css(VALE.soilDeep, 0.3);
  c.fill();
  c.restore();
  outline(c, line, n);
  c.fillStyle = css(VALE.road);
  c.fill();
  const ys = line.map(([, y]) => y);
  const top = Math.min(...ys) - ROAD_W;
  const foot = Math.max(...ys) + ROAD_W;
  outline(c, line, n);
  grain(c, { x: 0, y: top, w: width, h: foot - top }, 1.5, (x, y) => {
    const s = across(line, n, x, y) / (ROAD_W / 2);
    // Worn paler down the middle, the morning's sun on the packed sand.
    let col = mix(VALE.road, VALE.roadLit, clamp01(0.7 - Math.abs(s) * 0.8));
    for (const rut of [-0.42, 0.42]) {
      const d = Math.abs(s - rut - (fbm(x / 260, rut, 5, 2) - 0.5) * 0.12);
      if (d < 0.16) col = mix(col, VALE.roadRut, (1 - d / 0.16) ** 1.5 * 0.6);
      if (s - rut > 0.1 && s - rut < 0.2) col = tone(col, 0.08);
    }
    col = tone(col, (fbm(x / 60, y / 14, 11, 3) - 0.5) * 0.3);
    col = tone(col, (fbm(x / 9, y / 4, 12, 2) - 0.5) * 0.2);
    col = tone(col, (valueNoise(x / 1.6, y / 1.6, 13) - 0.5) * 0.22);
    col = tone(col, -clamp01(Math.abs(s) - 0.72) * 1.4);
    return [...col, 255] as [number, number, number, number];
  });
  outline(c, line, n);
  ink(c, 1.4, 0.28);
  // Pebbles on the sand, a few to a stretch.
  const r = rng(17);
  for (let i = 0; i < line.length; i += 3) {
    if (r() < 0.45) continue;
    const [x, y] = line[i];
    const off = (r() - 0.5) * ROAD_W * 0.8;
    pebble(c, x + n[i][0] * off, y + n[i][1] * off, 1.6 + r() * 3, 400 + i);
  }
  return line;
}
