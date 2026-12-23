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
import { depthScale } from "./trail-camera";
import { TRAIL_H } from "./trail-frame";
import { roadHalf } from "./trail-placement";
import { coliseumParts, PODIUM_RX, PODIUM_RY } from "./props/coliseum";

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
) {
  const side = (i: number, s: number) => {
    const [x, y] = line[i];
    const wear = (fbm(x / 70, s * 9, 3, 3) - 0.5) * 10 * depthScale(y);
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
  widenEnd = false,
) {
  const line = roadLine(bends);
  const n = normals(line);
  const half = halves(line, widenEnd);
  // Its shade on the grass below, then the sand.
  outline(c, line, n, half);
  c.save();
  c.translate(0, 5);
  c.fillStyle = css(VALE.soilDeep, 0.3);
  c.fill();
  c.restore();
  outline(c, line, n, half);
  c.fillStyle = css(VALE.road);
  c.fill();
  const ys = line.map(([, y]) => y);
  const most = Math.max(...half);
  const top = Math.min(...ys) - most * 2;
  const foot = Math.max(...ys) + most * 2;
  outline(c, line, n, half);
  grain(c, { x: 0, y: top, w: width, h: foot - top }, 1.5, (x, y) => {
    const s = across(line, n, half, x, y);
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
  outline(c, line, n, half);
  ink(c, 1.4, 0.28);
  // Pebbles on the sand, a few to a stretch.
  const r = rng(17);
  for (let i = 0; i < line.length; i += 3) {
    if (r() < 0.45) continue;
    const [x, y] = line[i];
    const off = (r() - 0.5) * half[i] * 1.6;
    const k = depthScale(y);
    pebble(
      c,
      x + n[i][0] * off,
      y + n[i][1] * off,
      (1.6 + r() * 3) * k,
      400 + i,
    );
  }
  return line;
}

/**
 * Flagstones over the current path's box: rows that shrink toward the back
 * as the road does, each stone a touch different, worn paler down the
 * line feet take (`wornX`, `wornHalf`).
 */
function flagstones(
  c: Ctx,
  box: { x: number; y: number; w: number; h: number },
  seed: number,
  wornX: number,
  wornHalf: number,
) {
  grain(c, box, 1.2, (px, py) => {
    const v = (py - box.y) / box.h;
    const rowH = 4 + v * 7;
    const row = Math.floor((py - box.y) / rowH);
    const flagW = rowH * 2.2;
    const off = (row % 2) * flagW * 0.5;
    const bx = (px + off) % flagW;
    const by = (py - box.y) % rowH;
    let col = tone(
      VALE.stone,
      (valueNoise(Math.floor((px + off) / flagW), row, seed) - 0.5) * 0.25,
    );
    col = tone(col, (fbm(px / 9, py / 9, seed + 1, 2) - 0.5) * 0.15);
    if (bx < 1.2 || by < 1) col = tone(col, -0.3);
    col = mix(
      col,
      VALE.roadLit,
      clamp01(0.4 - Math.abs(px - wornX) / wornHalf) * 0.5,
    );
    return [...col, 255] as [number, number, number, number];
  });
}

/**
 * The Keeper's apron (owner, 21 Dec: the road must arrive at the
 * Coliseum, not at a floating plaza): a paved walk round the podium's foot
 * and a forecourt from the road's end, where the Keeper's stop stands, up
 * to the steps at the gate, in one piece. Painted before the building,
 * which stands on it. Its edge is the road's soft line.
 */
export function keeperApron(
  c: Ctx,
  end: P,
  building: { x: number; footY: number; k: number },
) {
  const { x, footY, k } = building;
  const g = coliseumParts(x, footY, k);
  const [sx, sy] = g.stepsFoot;
  const endHalf = roadHalf(end[1]) * 2.6;
  const top = g.cy;
  const shape = () => {
    c.beginPath();
    // The walk round the podium, a stride wider than it.
    c.ellipse(
      x,
      g.cy,
      (PODIUM_RX + 22) * k,
      (PODIUM_RY + 9) * k,
      0,
      0,
      Math.PI * 2,
    );
    // The forecourt: from the steps' foot, widening to the road's end.
    const wide = g.stepsHalf * 1.9;
    c.moveTo(sx - wide, top);
    c.lineTo(sx + wide, top);
    c.bezierCurveTo(
      sx + wide,
      sy + 10 * k,
      end[0] + endHalf,
      end[1] - 30 * k,
      end[0] + endHalf,
      end[1] + 28,
    );
    c.quadraticCurveTo(end[0], end[1] + 44, end[0] - endHalf, end[1] + 28);
    c.bezierCurveTo(
      end[0] - endHalf,
      end[1] - 30 * k,
      sx - wide,
      sy + 10 * k,
      sx - wide,
      top,
    );
    c.closePath();
  };
  // Its shade on the grass below, as the road's.
  c.save();
  c.translate(0, 4);
  shape();
  c.fillStyle = css(VALE.soilDeep, 0.25);
  c.fill("nonzero");
  c.restore();
  shape();
  c.fillStyle = css(VALE.stone);
  c.fill("nonzero");
  const x0 = Math.min(x - (PODIUM_RX + 24) * k, end[0] - endHalf) - 4;
  const x1 = Math.max(x + (PODIUM_RX + 24) * k, end[0] + endHalf) + 4;
  const y0 = g.cy - (PODIUM_RY + 10) * k;
  shape();
  flagstones(
    c,
    { x: x0, y: y0, w: x1 - x0, h: end[1] + 48 - y0 },
    861,
    (sx + end[0]) / 2,
    Math.abs(sx - end[0]) + endHalf,
  );
  // A soft edge where it meets the grass, as the road's.
  shape();
  ink(c, 1.4, 0.28);
}
