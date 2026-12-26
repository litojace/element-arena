// Flame Ring, its signature: a wreath of standing candle flames that runs
// out over the terrace, each on its own wick and leaning the way it runs, on
// a ring of hot wax exactly as wide as what hits. Soot is left where it ran.
import {
  EMBERWING as E,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import { drawBand, drawFade, drawWavy } from "../kit/band";
import type { Landing } from "../kit/landings";
import { clamp, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Gone, Thing } from "../kit/vanished";
import { flamesTogether, onWall, type Flame } from "../../fire/burning";
import { LANTERN_FIRE } from "../../fire/fight-fire";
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
  const burning: Flame[] = [];
  for (const f of flames) {
    const far = mix(1, FAR_SIDE, clamp(-Math.sin(f.a))),
      // Never up behind the words that say when to jump.
      room = Math.max(0, (f.y + 6 - stage.underNotice) / FLAME),
      size = Math.min(
        room,
        (least + more * hash(f.seed)) * f.size * high * tall * far,
      ),
      at = {
        x: f.x,
        y: f.y + 6,
        seed: f.seed,
        time: stage.sway * 1000,
        tones: LANTERN_FIRE,
        depth: stage.fx.standDepth(f.y + 6),
      };
    const wall = onWall(f.a);
    // The wax burns all along; here and there a candle stands up out of it.
    burning.push({
      ...at,
      wide:
        (stage.low ? 96 : 76) *
        (0.85 + 0.4 * hash(f.seed * 3)) *
        Math.min(1, size) *
        wall.wide,
      tall: FLAME * size * 0.72 * wall.tall,
      turn: Math.cos(f.a) * 0.1,
    });
  }
  burning.sort((p, q) => p.y - q.y);
  flamesTogether(
    stage.fx,
    burning,
    stage.fx.standDepth(32) - stage.fx.standDepth(0),
  );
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
/** The soot behind it: how far behind its middle it is gone (px), how dark. */
const SOOT = { behind: 85, alpha: 0.36, low: { behind: 63, alpha: 0.4 } };
/** The lines along its edges, and how wide they are (px). */
const LINE = { inner: 3, light: 11, bright: 5 };
/** The waves in it: how much of its width each fills, and how far they waver. */
const WAVES = { wide: 0.6, bright: 0.34, waver: 0.13 },
  /** About how long one is (px), and in how many pieces it is drawn. */
  WAVE = { long: 130, pieces: 5 };
/** The ring on the floor: soot behind it, and wax exactly as wide as what hits. */
function drawWax(stage: Stage, x: number, y: number, R: number) {
  const half = E.ring.width,
    inner = Math.max(0, R - half),
    front = R + half,
    wide = front - inner,
    middle = inner + wide / 2,
    { behind, alpha } = stage.low ? SOOT.low : SOOT,
    band = (middle: number, wide: number, color: number, alpha = 1) =>
      drawBand(stage, x, y, middle, wide, color, alpha);
  // Where it has been, thinning out.
  drawFade(stage, x, y, R - behind, inner, LANTERN.soot, alpha);
  band(middle, wide, LANTERN.paper[0]);
  // It runs on in waves inside of its edges, brightest where it is deepest.
  const waves = Math.max(4, Math.round((TAU * middle) / WAVE.long)),
    at = stage.calm ? 0 : stage.sway * 2,
    edge = (a: number) =>
      middle + wide * WAVES.waver * Math.sin(a * waves + at),
    /** Dark behind the words that say when to jump; its front never is. */
    lit = (_x: number, y: number) =>
      Math.round(5 * smooth((y - stage.underNotice) / 40)) / 5;
  for (const [part, color] of [
    [WAVES.wide, LANTERN.melt[0]],
    [WAVES.bright, LANTERN.melt[1]],
  ])
    drawWavy(stage, x, y, edge, wide * part, waves * WAVE.pieces, color, lit);
  if (inner) band(inner, LINE.inner, LANTERN.line, 0.8);
  // Its front is what a raider jumps: the brightest line there is.
  band(front, LINE.light, LANTERN.flame[1], 0.55);
  band(front, LINE.bright, LANTERN.flame[3]);
}
export function drawRing(stage: Stage, r: Pick<Thing, "x" | "y" | "radius">) {
  const R = Math.max(1, r.radius),
    grown = clamp(R / 90);
  stage.fx.essential(() => drawWax(stage, r.x, r.y, R));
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
