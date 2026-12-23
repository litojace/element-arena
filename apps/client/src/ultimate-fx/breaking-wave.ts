import { mixColour } from "../animation/colour-cycle";
import type { Fx } from "../fx-engine";
import { hash, type G } from "../fx-kits";
import { WATER } from "../fx-bits/water";
import { BandShape, fillQuad } from "../graphics-list/band-shape";
import type { Lane } from "./lane";
import { LAST, POINTS, TIP, WaveSlices, type WavePose } from "./wave-slices";

/**
 * A breaking wave for Tidefin's ultimate: a wall of water with a dark back, a
 * clear face the light comes through, and a lip of foam that curls over in
 * front. It is a real solid, cut in slices along the wall (wave-slices.ts), so
 * it looks right whichever way it rolls. Tools only.
 */
type Shade = (color: number) => number;
/** Each strip's water, back foot first. */
const STRIPS: Shade[] = [
  (c) => mixColour(c, WATER.deep, 0.85),
  (c) => mixColour(c, WATER.deep, 0.6),
  (c) => mixColour(c, WATER.deep, 0.25),
  (c) => mixColour(c, WATER.white, 0.12),
  (c) => mixColour(c, WATER.white, 0.5),
  () => WATER.foam,
  () => WATER.white,
  () => mixColour(WATER.foam, WATER.glass, 0.4),
  () => WATER.glass,
  (c) => mixColour(c, WATER.glass, 0.35),
  (c) => mixColour(c, WATER.deep, 0.7),
];
/** The most a strip is lit or shaded, and in how many steps: each under one of 255. */
const LIGHT = 0.13,
  STEPS = 34;
const litStrips = new Map<number, number[]>();
/** Every strip of water of this colour in every light, darkest first. */
function litOf(color: number) {
  let lit = litStrips.get(color);
  if (!lit) {
    lit = STRIPS.flatMap((tone) =>
      Array.from({ length: STEPS * 2 + 1 }, (_, i) => {
        const light = (i / STEPS - 1) * LIGHT;
        return mixColour(
          tone(color),
          light > 0 ? WATER.white : WATER.deep,
          Math.abs(light),
        );
      }),
    );
    litStrips.set(color, lit);
  }
  return lit;
}

const LAVISH = 20,
  PLAIN = 11;
/** The wave being drawn: cut and drawn before the next. */
const slices = new WaveSlices(LAVISH);

/**
 * The wall of water, its foot at `pose.front` along the lane. Whoever it
 * rolls over is drawn before it as long as they are within its height: a
 * fighter is never lost inside it.
 */
export function breakingWave(
  fx: Fx,
  lane: Lane,
  pose: WavePose,
  color: number,
  alpha: number,
) {
  if (alpha <= 0 || pose.high < 1) return;
  const n = fx.lavish ? LAVISH : PLAIN,
    leftward = lane.dx < 0,
    // Rolling toward the camera its face shows; away from it, its back does.
    toward = lane.dy,
    { ground } = slices;
  slices.cut(lane, pose, n);
  // From the far end to the near one.
  for (let k = 0; k < n; k++) {
    const i = leftward ? n - 1 - k : k,
      a = i * POINTS,
      b = a + POINTS,
      g = fx.stand((ground[a + LAST] + ground[b + LAST]) / 2 - pose.high);
    water(g, i, pose, color, alpha, toward < -0.05);
    if (fx.lavish) laces(g, i, pose, alpha);
    rims(g, a, b, toward, alpha);
    if (toward > -0.5) lipFoam(g, i, pose, alpha);
  }
  // The near end, cut across: the hollow under its lip.
  const near = (leftward ? 0 : n) * POINTS;
  if (Math.abs(toward) < 0.9)
    endCap(fx.stand(ground[near + LAST] - pose.high + 1), near, color, alpha);
}

/** The water from slice `i` to the next: under the lip first, then over it. */
function water(
  g: G,
  i: number,
  pose: WavePose,
  color: number,
  alpha: number,
  backFirst: boolean,
) {
  const { x, y } = slices,
    lit = litOf(color);
  for (let k = 0; k < LAST; k++) {
    const s = backFirst ? LAST - 1 - k : k,
      a = i * POINTS + s,
      b = a + POINTS,
      // Broad lights that slide along it, never a facet of its own.
      light = Math.sin(i * 0.8 + s * 0.35 + pose.time * 4 + pose.seed);
    g.fillStyle(
      lit[s * (STEPS * 2 + 1) + STEPS + Math.round(light * STEPS)],
      alpha,
    );
    fillQuad(g, x[a], y[a], x[b], y[b], x[b + 1], y[b + 1], x[a + 1], y[a + 1]);
  }
}

/** Threads of foam drawn up its back and its face as it feeds the lip. */
const THREADS = [
  { from: 0, to: 4, share: 0.55 },
  { from: LAST, to: 8, share: 0.7 },
];
function laces(g: G, i: number, pose: WavePose, alpha: number) {
  const { x, y } = slices;
  for (const { from, to, share } of THREADS) {
    const k = (pose.time * 1.6 + hash(i * 3.7 + from)) % 1,
      at = from + (to - from) * k,
      n = Math.min(LAST - 1, Math.floor(at)),
      f = at - n,
      l = i * POINTS + n,
      r = (i + 1) * POINTS + Math.min(LAST - 1, n + (i % 2));
    g.lineStyle(
      2.2,
      WATER.foam,
      share * Math.sin(k * Math.PI) * alpha,
    ).lineBetween(
      x[l] + (x[l + 1] - x[l]) * f,
      y[l] + (y[l + 1] - y[l]) * f,
      x[r] + (x[r + 1] - x[r]) * f,
      y[r] + (y[r + 1] - y[r]) * f,
    );
  }
}

/** The lip's heads of foam: where along each slice they start. */
const HEADS = [0.15, 0.65];
const FOAM_SHADE = mixColour(WATER.foam, WATER.glass, 0.45);
/** The heads being drawn: x, y and radius of each. */
const heads = new Float64Array(HEADS.length * 3);
/** The lip breaks into foam: round heads of it, tumbling over the edge. */
function lipFoam(g: G, i: number, pose: WavePose, alpha: number) {
  const size = pose.high * (0.45 + 0.55 * pose.curl);
  if (size < 14) return;
  const { x, y } = slices,
    tip = i * POINTS + TIP,
    p = tip - 1,
    q = p + POINTS;
  HEADS.forEach((f, j) => {
    const k = (pose.time * 2.2 + hash(i * 5.1 + j)) % 1;
    heads[j * 3] = x[p] + (x[q] - x[p]) * f + (x[tip] - x[p]) * k;
    heads[j * 3 + 1] = y[p] + (y[q] - y[p]) * f + (y[tip] - y[p]) * k;
    heads[j * 3 + 2] =
      size * (0.095 + 0.07 * hash(i * 2.3 + j)) * (1.1 - 0.35 * k);
  });
  g.fillStyle(WATER.ink, alpha);
  for (let h = 0; h < heads.length; h += 3)
    g.fillCircle(heads[h], heads[h + 1], heads[h + 2] + 1.8);
  g.fillStyle(FOAM_SHADE, alpha);
  for (let h = 0; h < heads.length; h += 3)
    g.fillCircle(heads[h], heads[h + 1], heads[h + 2]);
  g.fillStyle(WATER.white, alpha);
  for (let h = 0; h < heads.length; h += 3) {
    const r = heads[h + 2];
    g.fillCircle(heads[h] - r * 0.2, heads[h + 1] - r * 0.25, r * 0.72);
  }
}

/** Ink where it meets the air and the floor, from slice `a` to slice `b`. */
function rims(g: G, a: number, b: number, toward: number, alpha: number) {
  const { x, y } = slices,
    edge = (p: number, width: number) =>
      g
        .lineStyle(width, WATER.ink, alpha)
        .lineBetween(x[a + p], y[a + p], x[b + p], y[b + p]);
  edge(0, 2.4);
  if (toward > 0.3) edge(LAST, 2.4);
  // Its crest against the sky, when it is seen from in front or behind.
  if (Math.abs(toward) > 0.6) edge(toward > 0 ? 4 : 6, 2);
}

/** The near end's own shapes, as pairs of points across each (wave-slices.ts). */
const BODY = [
  [0, LAST],
  [1, LAST],
  [2, 10],
  [3, 9],
  [4, 9],
];
const LIP = [
  [4, 8],
  [5, 8],
  [6, 7],
];
/** Water turning up its back into the lip: from each point toward another. */
const TURNS = [
  [1, LAST],
  [2, 10],
  [3, 9],
  [4, 8],
  [5, 7],
];
const LIP_END = [
  { p: 5, r: 0.1 },
  { p: 6, r: 0.13 },
  { p: 7, r: 0.1 },
];
const shape = new BandShape();
/**
 * The near end, cut across: dark water behind, and the hollow under the lip,
 * lit green through it. `at` is where its slice starts.
 */
function endCap(g: G, at: number, color: number, alpha: number) {
  const { x, y } = slices,
    point = (p: number) => ({ x: x[at + p], y: y[at + p] }),
    fill = (pairs: number[][]) => {
      shape.begin();
      for (const [p, q] of pairs)
        shape.add(x[at + p], y[at + p], x[at + q], y[at + q]);
      shape.fill(g);
    };
  g.lineStyle(4.4, WATER.ink, alpha).strokePoints(
    Array.from({ length: POINTS }, (_, p) => point(p)),
    true,
    true,
  );
  g.fillStyle(mixColour(color, WATER.deep, 0.5), alpha);
  fill(BODY);
  g.fillStyle(WATER.glass, alpha).fillPoints([4, 5, 8, 9].map(point), true);
  g.fillStyle(WATER.foam, alpha);
  fill(LIP);
  // The lip's foam, seen from its end.
  const high = y[at + LAST] - y[at + 4];
  for (const { p, r } of LIP_END) {
    g.fillStyle(WATER.ink, alpha).fillCircle(
      x[at + p],
      y[at + p],
      high * r + 1.8,
    );
    g.fillStyle(WATER.white, alpha).fillCircle(x[at + p], y[at + p], high * r);
  }
  for (const [part, share] of [
    [0.3, 0.8],
    [0.6, 0.6],
  ])
    g.lineStyle(2, WATER.foam, share * alpha).strokePoints(
      TURNS.map(([p, q]) => ({
        x: x[at + p] + (x[at + q] - x[at + p]) * part,
        y: y[at + p] + (y[at + q] - y[at + p]) * part,
      })),
      false,
    );
}
