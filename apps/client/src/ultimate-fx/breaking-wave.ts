import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import type { Fx } from "../fx-engine";
import { TAU, hash, type G } from "../fx-kits";
import { WATER } from "../fx-bits/water";
import { BandShape, fillQuad } from "../graphics-list/band-shape";
import type { Lane } from "./lane";
import { LipFoam } from "./lip-foam";
import { CREST, LAST, POINTS, WaveSlices, type WavePose } from "./wave-slices";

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
/** Its face breaks into foam from this high to this high: a lower swell is
 * one calm slope, all of it this strip's water. */
const FOAMS = [18, 40] as const,
  CALM = 3;
/** It is only a ripple up to this high, and a solid wave from this high. */
const RIPPLE = [0.5, 9] as const;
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
const slices = new WaveSlices(LAVISH),
  foam = new LipFoam(LAVISH);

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
  shown: number,
) {
  if (shown <= 0 || pose.high < 1) return;
  // The first of it is a ripple in clear water, not a dark pole on the floor.
  const alpha = shown * smoothstep(...RIPPLE, pose.high),
    n = fx.lavish ? LAVISH : PLAIN,
    leftward = lane.dx < 0,
    // Rolling toward the camera its face shows; away from it, its back does.
    toward = lane.dy,
    { ground } = slices;
  slices.cut(lane, pose, n);
  foam.cut(slices, pose, n, toward <= -0.5);
  // From the far end to the near one.
  for (let k = 0; k < n; k++) {
    const i = leftward ? n - 1 - k : k,
      a = i * POINTS,
      b = a + POINTS,
      g = fx.stand((ground[a + LAST] + ground[b + LAST]) / 2 - pose.high);
    water(g, i, n, pose, color, alpha, toward < -0.05);
    if (fx.lavish) laces(g, i, pose, alpha);
    rims(g, a, b, toward, alpha);
    foam.draw(g, i, alpha);
  }
  // The near end, cut across: the hollow under its lip.
  const near = (leftward ? 0 : n) * POINTS;
  if (Math.abs(toward) < 0.9)
    endCap(fx.stand(ground[near + LAST] - pose.high + 1), near, color, alpha);
}

/** The water from slice `i` of `n` to the next: under the lip first, then over it. */
function water(
  g: G,
  i: number,
  n: number,
  pose: WavePose,
  color: number,
  alpha: number,
  backFirst: boolean,
) {
  const { x, y } = slices,
    lit = litOf(color),
    foams = smoothstep(...FOAMS, pose.high);
  for (let k = 0; k < LAST; k++) {
    const s = backFirst ? LAST - 1 - k : k,
      a = i * POINTS + s,
      b = a + POINTS;
    // The rest of it stands before its back, except at the two ends.
    if (s < CREST && i > 0 && i < n - 1 && slices.turnedAway(i, s)) continue;
    // Broad lights that slide along it, never a facet of its own.
    const light = Math.sin(i * 0.8 + s * 0.35 + pose.time * 4 + pose.seed);
    const tone = (strip: number) =>
      lit[strip * (STEPS * 2 + 1) + STEPS + Math.round(light * STEPS)];
    g.fillStyle(
      s > CREST && foams < 1 ? mixColour(tone(CALM), tone(s), foams) : tone(s),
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

/** The points round an ellipse that are looked at. */
const RIM = Array.from({ length: 8 }, (_, i) => ({
  x: Math.cos((i * TAU) / 8),
  y: Math.sin((i * TAU) / 8),
}));
/**
 * Whether an ellipse on the floor is behind the wave drawn last: all round
 * its rim there is the wave, or the foam on its lip.
 */
export const behindWave = (x: number, y: number, wide: number, high: number) =>
  RIM.every((r) => {
    const px = x + r.x * wide,
      py = y + r.y * high;
    return slices.covers(px, py) || foam.covers(px, py);
  });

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
