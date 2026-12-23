// The sea of the Dream Tide as it comes in: one sheet of cloud from the
// court's edges to a billowing front, where today's plain band has its edge.
// Four plain rectangles as the band has, and a few triangles a billow: one long
// outline would be cut up again every frame, too much for a weak phone.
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
  /** How many points a billow of the front has. */
  STEPS = { full: 13, low: 6 },
  /** The plain rectangles end this far behind the front: past its creases (px). */
  JOIN = 50,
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

/** The shades of a billow, from its dark side to its sunny one. */
const SHADES = Array.from({ length: 33 }, (_, i) => {
  const lit = i / 32;
  return lit > 0.5
    ? blend(DREAM.cloud[2], DREAM.cloud[3], smooth(lit * 2 - 1))
    : blend(DREAM.cloud[1], DREAM.cloud[2], smooth(lit * 2));
});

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
  const front = tideFront(inset, time, low ? STEPS.low : STEPS.full);
  fill(g, front, inset, alpha);
  if (!low)
    BEHIND.forEach((far, row) => {
      if (inset > far)
        billows(g, tideFront(inset - far, time, 11, 0.37 * (row + 1)), alpha);
    });
  billows(g, front, alpha);
  g.lineStyle(3.5, DREAM.line, alpha).strokePoints(
    front as unknown as Phaser.Math.Vector2[],
    true,
  );
}
/** All behind the front: what is far from it in one piece a side. */
function fill(g: Pen, front: Front[], inset: number, alpha: number) {
  const base = Math.max(0, inset - JOIN),
    steps = front.length / BILLOWS,
    three = (a: Point, b: Point, c: Point) =>
      g.fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
  g.fillStyle(DREAM.cloud[2], alpha);
  if (base > 0)
    g.fillRect(0, 0, W, base)
      .fillRect(0, H - base, W, base)
      .fillRect(0, base, base, H - 2 * base)
      .fillRect(W - base, base, base, H - 2 * base);
  for (let i = 0; i < BILLOWS; i++) {
    const [a, b] = [rootOf(base, inset, i), rootOf(base, inset, i + 1)],
      first = front[i * steps],
      last = front[(i + 1) * steps - 1],
      next = front[((i + 1) % BILLOWS) * steps];
    // Round a corner of the court, that corner is in it too.
    if (a.x !== b.x && a.y !== b.y) {
      const corner = a.flat ? { x: b.x, y: a.y } : { x: a.x, y: b.y };
      three(first, a, corner);
      three(first, corner, b);
    } else three(first, a, b);
    three(first, b, last);
    for (let k = i * steps + 1; k < (i + 1) * steps - 1; k++)
      three(first, front[k], front[k + 1]);
    // And the crease between it and the next one.
    three(b, last, next);
  }
}
/** Where billow `i` begins, on the edge of the plain rectangles behind it. */
function rootOf(base: number, inset: number, i: number) {
  const { x, y, nx, ny } = round(inset, STARTS[i]),
    left = nx > 0 ? base : W - base,
    top = ny > 0 ? base : H - base;
  if (Math.abs(ny) > 0.999) return { x, y: top, flat: true };
  if (Math.abs(nx) > 0.999) return { x: left, y, flat: false };
  return { x: left, y: top, flat: false };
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
      b = front[(i + 1) % n];
    // Nothing in the creases, where one goes under the next.
    if (a.billow !== b.billow || a.v < CREASE || b.v > 1 - CREASE) continue;
    const lit = clamp(0.5 + 0.5 * (a.nx * SUN.x + a.ny * SUN.y)),
      c = back(a),
      d = back(b);
    g.fillStyle(SHADES[Math.round(lit * 32)], alpha)
      .fillTriangle(a.x, a.y, b.x, b.y, d.x, d.y)
      .fillTriangle(a.x, a.y, d.x, d.y, c.x, c.y);
  }
}
