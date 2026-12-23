// Flame Ring, its signature: a wreath of standing candle flames that runs
// out over the terrace, each on its own wick and leaning the way it runs, on
// a ring of hot wax exactly as wide as what hits. Soot is left where it ran.
import {
  EMBERWING as E,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import { drawBand } from "../kit/band";
import type { Landing } from "../kit/landings";
import { clamp, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Gone, Thing } from "../kit/vanished";
import { drawFlame, FOOT } from "./lantern";
import { LANTERN } from "./palette";
import {
  CROWN_LIFE,
  drawBreath,
  drawCrown,
  drawWake,
  lightWreath,
  spreadOf,
} from "./ring-show";

export const RING_LIFE = CROWN_LIFE;
/** How long its flames take to gutter once it has run its way (s). */
export const GUTTERS = 0.4;
/** How far apart its flames stand (px). */
const APART = { high: 40, low: 62 };
/** How tall they are, and how much taller some; the signature's, so the tallest. */
const TALL = { grand: [1.6, 1.5], calm: [1.24, 0.53], low: [0.96, 0.41] };
/** A flame of size 1 is this tall (px). */
const FLAME = 58;
/** They stand this far inside of its middle, so none hides its outer edge (px). */
const STANDS_IN = 14;
/** Of their height, at the far side: there they rise across the edge. */
const FAR_SIDE = 0.68;
/** What is left of their height once the ring is wide, where they are tallest. */
const THINNED = 0.7;

export const ringsNow = (stage: Stage): Thing[] =>
  (stage.state.raid!.flameRings ?? []).map((r) => ({
    key: `ring-${r.id}`,
    kind: "ring",
    x: r.x,
    y: r.y,
    radius: r.radius,
  }));

/** The flames in view, evenly round it; the count never jumps as it grows. */
export function wreath(stage: Stage, r: Pick<Thing, "x" | "y" | "radius">) {
  const apart = stage.low ? APART.low : APART.high,
    // Twice as many each time there is room: the new ones rise between the old.
    want = Math.max(6, (TAU * r.radius) / apart),
    level = Math.max(0, Math.log2(want / 6)),
    whole = Math.floor(level),
    young = smooth((level - whole) / 0.45),
    count = 6 * 2 ** whole,
    flames: { x: number; y: number; a: number; size: number; seed: number }[] =
      [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + 0.2,
      out = Math.max(0, r.radius - STANDS_IN),
      x = r.x + Math.cos(a) * out,
      y = r.y + Math.sin(a) * out;
    if (!stage.sees(x, y, 30, 80)) continue;
    // The odd ones came last.
    const size = whole && i % 2 ? young : 1;
    flames.push({ x, y, a, size, seed: hash((i * 8192) / count) * 97 });
  }
  return flames;
}
function drawWreath(
  stage: Stage,
  r: Pick<Thing, "x" | "y" | "radius">,
  high: number,
) {
  const flames = wreath(stage, r),
    [least, more] = stage.grand ? TALL.grand : stage.low ? TALL.low : TALL.calm,
    spread = spreadOf(r.radius),
    tall = stage.grand ? mix(1, THINNED, spread) : 1;
  if (stage.grand) lightWreath(stage, flames, high, spread);
  for (const f of flames) {
    const far = mix(1, FAR_SIDE, clamp(-Math.sin(f.a))),
      // Never up behind the words that say when to jump.
      room = Math.max(0, (f.y + 6 - stage.underNotice) / FLAME);
    drawFlame(stage, f.x, f.y + 6, 0, {
      size: Math.min(
        room,
        (least + more * hash(f.seed)) * f.size * high * tall * far,
      ),
      lean: Math.cos(f.a) * 0.3,
      seed: f.seed,
    });
  }
}
/** Before it goes, flames are lit one by one round its foot. */
export function ringWarning(stage: Stage, w: RaidWarning) {
  const k = stage.progress(w),
    n = stage.low ? 8 : 12,
    r = 60 + k * 25;
  if (stage.grand) drawBreath(stage, w.x, w.y, k);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU - Math.PI / 2,
      lit = smooth((k * 1.25 - i / n) / 0.16);
    drawFlame(stage, w.x + Math.cos(a) * r, w.y + Math.sin(a) * r + 4, 0, {
      size: 0.62 * lit,
      // They bow in as it draws breath.
      lean: -Math.cos(a) * 0.35 * smooth((k - 0.7) / 0.3),
      seed: i,
    });
  }
}
/**
 * The first of it: a crown of flames, and hot wax under it. Without the crown
 * the wax would lie there bare, a flat oval; the ring itself is start enough.
 */
export function drawRingStart(stage: Stage, { cast: c, age }: Landing) {
  if (!stage.grand) return;
  drawCrown(stage, c, age);
  stage.fx.floorSolid
    .fillStyle(LANTERN.flame[1], 0.6 * (1 - smooth(age / 0.4)))
    .fillEllipse(c.x, c.y + FOOT, 150 + 160 * age, 90 + 100 * age);
}
/** A ring whose line wavers, `wave` px each way, about 130 px at a time. */
function running(x: number, y: number, r: number, wave: number, at: number) {
  const waves = Math.max(4, Math.round((TAU * r) / 130)),
    count = waves * 6;
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * TAU,
      R = r + wave * Math.sin(a * waves + at);
    return { x: x + Math.cos(a) * R, y: y + Math.sin(a) * R };
  });
}
type Line = readonly { x: number; y: number }[];
/** A closed line that is only as strong as `alphaAt` has it, from 0 to 1. */
function strokeFading(
  g: Stage["fx"]["g"],
  line: Line,
  width: number,
  color: number,
  alphaAt: (at: Line[number]) => number,
) {
  const STEPS = 5,
    levels = line.map((p) => Math.round(alphaAt(p) * STEPS));
  // Runs of one strength, each drawn whole.
  for (let from = 0, i = 1; i <= line.length; i++) {
    if (i < line.length && levels[i] === levels[from]) continue;
    const run = line.slice(from, i + 1),
      whole = run.length === line.length;
    if (levels[from])
      g.lineStyle(width, color, levels[from] / STEPS).strokePoints(
        // The last one runs on into the first.
        i === line.length && !whole ? [...run, line[0]] : run,
        whole,
      );
    from = i;
  }
}
export function drawRing(stage: Stage, r: Pick<Thing, "x" | "y" | "radius">) {
  const g = stage.fx.floorSolid,
    R = Math.max(1, r.radius),
    half = E.ring.width,
    grown = clamp(R / 90);
  // Where it has been: soot, thinning out.
  for (const [behind, wide, alpha] of stage.low
    ? [[46, 34, 0.26]]
    : [
        [40, 30, 0.32],
        [70, 30, 0.14],
      ])
    if (R > behind + wide / 2)
      drawBand(stage, r.x, r.y, R - behind, wide, LANTERN.soot, alpha);
  // The wax it stands in: exactly what hits, from edge to edge.
  stage.fx.essential(() => {
    const inner = Math.max(0, R - half),
      mid = (inner + R + half) / 2,
      wide = R + half - inner;
    drawBand(stage, r.x, r.y, mid, wide, LANTERN.paper[0], 0.95);
    // It runs on in waves inside of its edges, brightest where it is deepest.
    for (const [part, color] of [
      [0.6, LANTERN.melt[0]],
      [0.34, LANTERN.melt[1]],
    ])
      strokeFading(
        g,
        running(r.x, r.y, mid, wide * 0.13, stage.calm ? 0 : stage.sway * 2),
        wide * part,
        color,
        // Dark behind the words that say when to jump; its front never is.
        ({ x, y }) =>
          stage.sees(x, y, 40) ? smooth((y - stage.underNotice) / 40) : 0,
      );
    if (inner) g.lineStyle(3, LANTERN.line, 0.8).strokeCircle(r.x, r.y, inner);
    // Its front is what a raider jumps: the brightest line there is.
    g.lineStyle(11, LANTERN.flame[1], 0.55).strokeCircle(r.x, r.y, R + half);
    g.lineStyle(5, LANTERN.flame[3], 1).strokeCircle(r.x, r.y, R + half);
  });
  if (stage.grand) drawWake(stage, { x: r.x, y: r.y, radius: R });
  drawWreath(stage, { x: r.x, y: r.y, radius: R }, 0.55 + 0.45 * grown);
}
/** It has run its way: the wax goes dark and the flames sink onto it. */
export function drawRingGone(stage: Stage, g: Gone) {
  const left = 1 - smooth(g.age / GUTTERS);
  drawBand(
    stage,
    g.x,
    g.y,
    g.radius,
    E.ring.width * 2,
    LANTERN.soot,
    0.3 * left,
  );
  drawWreath(stage, g, left);
}
