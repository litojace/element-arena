// Thunderclap: two brass cymbals go wide on either side of the twin and clash
// over its head; the whole of its round jumps with the sound.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { drawStar } from "./current";
import { STORM } from "./palette";
import { BELL_HALF, bellOf, TWIN_FEET } from "./twins";

export const CLAP_LIFE = 1;
/** A cymbal as it is drawn, half of it (px), at this much of its painting. */
const SIZE = 0.72,
  HALF = 57 * SIZE;
/** How far off its arms hold them, and how close they come (px). */
const WIDE = 104,
  SHUT = HALF * 0.2;
/** When they swing in, of the wind-up. */
const SWINGS = 0.8;

interface Pair {
  /** Each from the middle, and both over its ground (px). */
  apart: number;
  up: number;
  /** How far they are turned to each other, 0 to 1. */
  shut: number;
}
/**
 * Where a twin holds them: at the end of its arms, a little under the middle
 * of its bell, and where they clash: on top of its bell, clear of its face
 * and whole on screen.
 */
function places(stage: Stage) {
  const bell = bellOf(stage),
    highest = stage.boss.y + TWIN_FEET - stage.top - HALF - 34;
  return {
    held: bell - 22,
    clash: Math.min(bell + BELL_HALF + HALF * 0.7, Math.max(bell, highest)),
  };
}
/** On their way in, `k` 0 to 1: up beside it first, then together over it. */
export function swingIn(stage: Stage, k: number): Pair {
  const { held, clash } = places(stage),
    shut = clamp((k - 0.3) / 0.7) ** 2;
  return {
    apart: mix(WIDE, SHUT, shut),
    up: mix(held, clash, easeOut(k / 0.65)),
    shut,
  };
}
/** Sprung apart after the clash, and down to where they are held. */
function springOut(stage: Stage, age: number): Pair {
  const { held, clash } = places(stage),
    open = easeOut((age - 0.05) / 0.25);
  return {
    apart: mix(SHUT, WIDE, open),
    up: mix(clash, held, smooth((age - 0.12) / 0.34)),
    shut: 1 - open * 0.8,
  };
}
function drawPair(
  stage: Stage,
  { apart, up, shut }: Pair,
  { alpha, rock, over }: { alpha: number; rock: number; over: boolean },
) {
  if (alpha <= 0.01) return;
  const { x, y } = stage.boss;
  for (const side of [-1, 1])
    stage.put(
      `cymbal-${Math.round(clamp(shut) * 3)}`,
      x + side * apart,
      y + TWIN_FEET,
      up,
      {
        scale: SIZE,
        flip: side > 0,
        turn: side * rock,
        alpha,
        // Held, its curls lie over their straps.
        depth: over ? stage.beforeBoss() : stage.behindBoss(),
      },
    );
}
export function clapWarning(stage: Stage, w: RaidWarning) {
  const k = stage.progress(w),
    out = easeOut(k / 0.5),
    swing = clamp((k - SWINGS) / (1 - SWINGS)),
    pair = swingIn(stage, swing);
  drawPair(
    stage,
    {
      ...pair,
      apart: pair.apart - 40 * (1 - out),
      up: pair.up - 30 * (1 - out),
    },
    {
      alpha: smooth(k * 6),
      rock: 0.16 * out * (1 - swing) + 0.03 * Math.sin(stage.sway * 9),
      over: swing > 0,
    },
  );
}
export function drawClap(stage: Stage, { cast: c, age }: Landing) {
  const g = stage.fx.floorSolid,
    hot = 1 - smooth(age / 0.42),
    pair = springOut(stage, age);
  // All of its round at once, to its very edge.
  g.fillStyle(STORM.brass[2], 0.46 * hot).fillCircle(c.x, c.y, c.radius);
  g.lineStyle(2 + 6 * hot, STORM.brass[3], hot).strokeCircle(
    c.x,
    c.y,
    c.radius,
  );
  dust(stage, c, age);
  drawPair(stage, pair, {
    alpha: 1 - smooth((age - 0.4) / 0.4),
    rock: Math.sin(age * 70) * 0.05 * hot + 0.1 * (1 - pair.shut),
    over: true,
  });
  const spark = 1 - smooth((age - 0.04) / 0.22);
  if (spark > 0.01)
    drawStar(
      stage.fx.solid,
      stage.boss.x,
      stage.boss.y + TWIN_FEET - places(stage).clash,
      mix(20, 46, easeOut(age / 0.12)),
      spark,
    );
}
/** The floor's dust hops in rings, one after the other as the sound goes by. */
function dust(stage: Stage, c: Landing["cast"], age: number) {
  const g = stage.fx.floorSolid,
    rings = stage.low ? 2 : 4;
  for (let r = 0; r < rings; r++) {
    const radius = (c.radius * (r + 0.75)) / rings,
      count = Math.round(radius / (stage.low ? 9 : 6.5));
    for (let i = 0; i < count; i++) {
      const s = c.id + r * 71 + i * 3,
        since = age - (r / rings) * 0.14,
        air = 0.3 + 0.16 * hash(s);
      if (since <= 0 || since >= air * 1.7) continue;
      const a = ((i + hash(s + 1) * 0.7) / count) * TAU,
        x = c.x + Math.cos(a) * radius,
        y = c.y + Math.sin(a) * radius,
        up = Math.sin(clamp(since / air) * Math.PI) * (13 + 17 * hash(s + 2)),
        size = 2 + 2.6 * hash(s + 3),
        show = 1 - smooth((since - air) / (air * 0.7));
      g.fillStyle(STORM.line, 0.4 * show).fillEllipse(x, y, size * 2.4, size);
      g.fillStyle(i % 3 ? STORM.dust : STORM.cream, show).fillCircle(
        x,
        y - up,
        size,
      );
    }
  }
}
