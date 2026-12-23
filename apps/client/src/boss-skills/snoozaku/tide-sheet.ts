// The sea of the Dream Tide as it comes in: one sheet of cloud from the
// court's edges to a billowing front, where today's plain band has its edge.
// Flat and drawn once, so a weak phone pays for it as it did for the band.
import type Phaser from "phaser";
import { blend, clamp, hash, mix, smooth, TAU } from "../kit/motion";
import { DREAM } from "./palette";

type Pen = Phaser.GameObjects.Graphics;
type Point = { x: number; y: number };
const W = 1600,
  H = 900,
  /** How round its corners are (px), and its billows, one after another. */
  CORNER = 130,
  BILLOWS = 46,
  /** Each stands out by this much of its length. */
  ROUND = 0.4,
  /** How deep the shaded side of a billow is (px). */
  LIP = 17,
  /** How much of a billow's length goes under the next one, at each end. */
  CREASE = 0.03,
  /** The rows of billows behind the front, each so far behind the last (px). */
  BEHIND = [52, 104];
/** Where the sun is: up and to the left. */
const SUN = { x: -0.55, y: -0.83 };

/** Where each billow starts, as a share of the way round: long ones by short. */
const STARTS = (() => {
  const long = Array.from(
    { length: BILLOWS },
    (_, i) => 0.45 + 1.1 * hash(i * 3 + 5) + (i % 3 ? 0 : 0.75),
  );
  const whole = long.reduce((sum, w) => sum + w, 0);
  let at = 0;
  return [0, ...long.map((w) => (at += w / whole))];
})();

/** The place `f` of the way round a rounded box `inset` from the court's edge. */
function round(inset: number, f: number): Point & { nx: number; ny: number } {
  const r = CORNER,
    wide = W - 2 * inset - 2 * r,
    high = H - 2 * inset - 2 * r,
    bend = (TAU / 4) * r;
  let s = (f - Math.floor(f)) * 2 * (wide + high + 2 * bend);
  // Side by side, each with the corner after it; its inner side faces (nx, ny).
  const sides = [
    { x: inset + r, y: inset, dx: 1, dy: 0, long: wide },
    { x: W - inset, y: inset + r, dx: 0, dy: 1, long: high },
    { x: W - inset - r, y: H - inset, dx: -1, dy: 0, long: wide },
    { x: inset, y: H - inset - r, dx: 0, dy: -1, long: high },
  ];
  for (const { x, y, dx, dy, long } of sides) {
    const nx = -dy,
      ny = dx;
    if (s <= long) return { x: x + dx * s, y: y + dy * s, nx, ny };
    s -= long;
    if (s <= bend) {
      const a = s / r,
        // The corner's own middle, and the way from there back out to it.
        mx = x + dx * long + nx * r,
        my = y + dy * long + ny * r,
        ox = -nx * Math.cos(a) + dx * Math.sin(a),
        oy = -ny * Math.cos(a) + dy * Math.sin(a);
      return { x: mx + ox * r, y: my + oy * r, nx: -ox, ny: -oy };
    }
    s -= bend;
  }
  return { x: inset + r, y: inset, nx: 0, ny: 1 };
}
export interface Front extends Point {
  /** The way it faces, inward. */
  nx: number;
  ny: number;
  /** Along its billow, 0 to 1, which one, and how long that one is (px). */
  v: number;
  billow: number;
  long: number;
}
/** The front, all the way round: `steps` points to a billow. */
export function tideFront(
  inset: number,
  time: number,
  steps: number,
  /** Another row starts elsewhere on the way round. */
  turned = 0,
): Front[] {
  const front: Front[] = [],
    way = 2 * (W + H - 4 * inset);
  for (let i = 0; i < BILLOWS; i++) {
    const a = STARTS[i],
      b = STARTS[i + 1],
      long = (b - a) * way,
      breath = 1 + 0.1 * Math.sin(time * 1.7 + i * 2.4);
    for (let k = 0; k < steps; k++) {
      // Evenly round its half circle; it meets the next one in a crease.
      const turn = ((k + 0.5) / steps) * (TAU / 2),
        cos = -Math.cos(turn),
        sin = Math.sin(turn),
        v = (1 + cos) / 2,
        at = round(inset, turned + mix(a, b, v)),
        out = long * ROUND * (breath * sin - 0.6);
      front.push({
        x: at.x + at.nx * out,
        y: at.y + at.ny * out,
        // Its sides face along the front, its middle straight ahead.
        nx: at.nx * sin + at.ny * cos,
        ny: at.ny * sin - at.nx * cos,
        v,
        billow: i,
        long,
      });
    }
  }
  return front;
}

/** The sheet, its front about `inset` px in from every edge of the court. */
export function drawTideSheet(
  g: Pen,
  inset: number,
  time: number,
  alpha: number,
  low: boolean,
) {
  if (alpha <= 0.01) return;
  const front = tideFront(inset, time, low ? 7 : 13),
    n = front.length,
    top = front.reduce((best, p, i) => (p.y < front[best].y ? i : best), 0),
    rim = Array.from({ length: n + 1 }, (_, i) => front[(top + n - i) % n]);
  // One outline: round the court, in to the front, round it, and back out.
  g.fillStyle(DREAM.cloud[2], alpha).fillPoints(
    [
      { x: rim[0].x, y: 0 },
      { x: W, y: 0 },
      { x: W, y: H },
      { x: 0, y: H },
      { x: 0, y: 0 },
      { x: rim[0].x - 0.01, y: 0 },
      ...rim,
    ] as Phaser.Math.Vector2[],
    true,
  );
  BEHIND.forEach((far, row) => {
    if (inset > far)
      billows(
        g,
        tideFront(inset - far, time, low ? 6 : 11, 0.37 * (row + 1)),
        alpha,
      );
  });
  billows(g, front, alpha);
  g.lineStyle(3.5, DREAM.line, alpha).strokePoints(
    front as unknown as Phaser.Math.Vector2[],
    true,
  );
}
/** A row of billows stands up: each lit on one side and shaded on the other. */
function billows(g: Pen, front: Front[], alpha: number) {
  const n = front.length,
    back = (p: Front) => {
      const deep = LIP * Math.sin(p.v * (TAU / 2)) ** 0.6;
      return { x: p.x - p.nx * deep, y: p.y - p.ny * deep };
    };
  for (let i = 0; i < n; i++) {
    const a = front[i],
      b = front[(i + 1) % n],
      lit = clamp(0.5 + 0.5 * (a.nx * SUN.x + a.ny * SUN.y)),
      color =
        lit > 0.5
          ? blend(DREAM.cloud[2], DREAM.cloud[3], smooth(lit * 2 - 1))
          : blend(DREAM.cloud[1], DREAM.cloud[2], smooth(lit * 2)),
      c = back(a),
      d = back(b);
    // Nothing in the creases, where one goes under the next.
    if (a.billow !== b.billow || a.v < CREASE || b.v > 1 - CREASE) continue;
    g.fillStyle(color, alpha)
      .fillTriangle(a.x, a.y, b.x, b.y, d.x, d.y)
      .fillTriangle(a.x, a.y, d.x, d.y, c.x, c.y);
  }
}
