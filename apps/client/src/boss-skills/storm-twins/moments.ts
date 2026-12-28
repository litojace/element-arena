// The twins' own moments: a high five for a new chapter, sparks knocked off
// them, and what comes off an umbrella when one goes down.
import { STAND_STEP } from "../../fx-engine";
import type { Moment, MomentKind } from "../kit/moments";
import { clamp, easeOut, mix, smooth, TAU } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import { flight, thrownRound } from "../kit/thrown";
import { drawSparks, drawStar } from "./current";
import {
  chestOf,
  isBlue,
  isFirst,
  type Point,
  tipOf,
  TWIN_FEET,
  twinAt,
} from "./twins";

export const MOMENT_LIFE: Record<MomentKind, number> = {
  chapter: 1.7,
  hurt: 0.5,
  stagger: 1.2,
  beaten: 2.6,
};
/** When the two hands meet, and how long they stay (s). */
const SLAP = 0.42,
  STAYS = 1.1;

/** Twins this close (px, side by side) have no room between them: the hands
 * meet over their heads, so neither face is covered. */
const CLOSE = 250,
  OVERHEAD = 190,
  /** Their fingertips under the notice below the boss's bar. */
  HIGHEST = 178;
/** How big a hand is, of its painting. */
export const HAND = 1;
/** Where the hands meet: a place on the ground and how high over it. */
export function meetingPlace(a: Point, b: Point) {
  const near = smooth((CLOSE - Math.abs(a.x - b.x)) / 60),
    middle = (a.y + b.y) / 2 + TWIN_FEET,
    overhead = middle - Math.min(a.y, b.y) + OVERHEAD;
  return {
    x: (a.x + b.x) / 2,
    y: middle,
    up: Math.min(mix(66, overhead, near), Math.max(40, middle - HIGHEST)),
  };
}
/** The side Fizz was on when they drew back: they may cross as they float. */
const fizzSide = new WeakMap<Moment, number>();

function chapter(stage: Stage, m: Moment) {
  if (!isFirst(stage)) return;
  const [a, b] = (stage.state.raid!.twins ?? []).map((t) =>
    twinAt(stage, t.id),
  );
  if (!a || !b) return;
  if (!fizzSide.has(m)) fizzSide.set(m, a.x > b.x ? 1 : -1);
  const { x, y, up: meets } = meetingPlace(a, b),
    k = clamp(m.age / SLAP),
    since = m.age - SLAP,
    // Drawn back first, then in; a little give as they meet.
    apart =
      since < 0
        ? mix(150, 24, k ** 3) + 40 * Math.sin(k * Math.PI)
        : 24 + 7 * Math.sin(clamp(since / 0.16) * Math.PI),
    show = smooth(m.age / 0.14) * (1 - smooth((m.age - STAYS) / 0.4)),
    up = meets + 10 * Math.sin(k * Math.PI),
    right = fizzSide.get(m);
  for (const side of [-1, 1])
    stage.put(side === right ? "hand-0" : "hand-1", x + side * apart, y, up, {
      scale: HAND,
      flip: side > 0,
      turn: side * mix(0.5, 0.06, k),
      alpha: show,
    });
  if (since <= 0) return;
  const spark = 1 - smooth((since - 0.08) / 0.32);
  if (spark > 0.01)
    // Behind the hands, all round them: over them it would white them out.
    stage.stand(y - STAND_STEP, (g) =>
      drawStar(g, x, y - up - 8, mix(36, 84, easeOut(since / 0.14)), spark),
    );
  drawSparks(
    stage,
    thrownRound(x, y, 16, stage.low ? 8 : 18, [130, 360], [120, 340], m.seed),
    since,
    0.95,
    "both",
    up,
  );
}
/** What comes off a beaten umbrella (scripts/boss-skills/paint/umbrella.ts). */
const OFF_IT = { rib: "wreck-0", cap: "wreck-1", drop: "wreck-2" };
/** Each of the two falls apart its own way. */
const seedOf = (stage: Stage, m: Moment) => m.seed + (isBlue(stage) ? 71 : 0);
/** The rain it was full of: gone where it lands. */
function drops(stage: Stage, m: Moment) {
  const { x, y, age } = m;
  const count = stage.low ? 5 : 12;
  for (const [i, t] of thrownRound(
    x,
    y + TWIN_FEET,
    30,
    count,
    [70, 190],
    [190, 340],
    seedOf(stage, m) + 9,
  ).entries()) {
    const now = flight(t, age),
      was = flight(t, Math.max(0, age - 0.03));
    if (now.landed) continue;
    stage.put(OFF_IT.drop, now.x, now.y, now.up + 30, {
      scale: 0.5 + 0.12 * (i % 3),
      // Its point trails behind it.
      turn:
        Math.atan2(now.y - now.up - was.y + was.up, now.x - was.x) - TAU / 4,
      alpha: smooth(age / 0.08),
    });
  }
}
/** One last little spark, off the end of its rod. */
function lastSpark(stage: Stage, m: Moment) {
  const show = smooth(m.age / 0.08) * (1 - smooth((m.age - 0.16) / 0.3));
  if (show <= 0.01) return;
  const tip = tipOf(stage) ?? { x: m.x, y: m.y - chestOf(stage) * 2 };
  drawStar(
    stage.fx.solid,
    tip.x,
    tip.y,
    mix(8, 22, easeOut(m.age / 0.2)),
    show,
  );
}
/** It is done: a rib springs out of it bent, a cap pops off another, the rain falls out. */
function beaten(stage: Stage, m: Moment) {
  const left = 1 - smooth((m.age - 2) / 0.55),
    [cap, ...ribs] = thrownRound(
      m.x,
      m.y + TWIN_FEET,
      26,
      stage.low ? 2 : 3,
      [70, 150],
      [210, 330],
      seedOf(stage, m),
    );
  for (const [i, t] of [cap, ...ribs].entries()) {
    const now = flight(t, m.age);
    stage.put(i ? OFF_IT.rib : OFF_IT.cap, now.x, now.y, now.up + 5, {
      scale: i ? 0.95 : 0.85,
      turn: now.still && !i ? TAU / 4 : now.turn,
      alpha: left,
      depth: now.still ? LYING + 0.004 : undefined,
    });
  }
  drops(stage, m);
  lastSpark(stage, m);
}
export function drawMoment(stage: Stage, m: Moment) {
  if (m.kind === "chapter") return chapter(stage, m);
  if (m.kind === "beaten") return beaten(stage, m);
  drawSparks(
    stage,
    thrownRound(
      m.x,
      m.y + TWIN_FEET,
      24,
      m.kind === "hurt" ? 3 : stage.low ? 5 : 10,
      [80, 220],
      [70, 210],
      m.seed,
    ),
    m.age,
    MOMENT_LIFE.hurt,
    isBlue(stage),
    chestOf(stage),
  );
}
