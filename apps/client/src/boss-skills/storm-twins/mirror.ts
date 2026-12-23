// Mirror Charge (Ascendant): copper hoops hold each twin's charge, one for
// each hit it still needs. A hit knocks one off; those left at the end burst.
import {
  type RaidWarning,
  type StormMirror,
} from "../../../../../packages/shared/src/raid";
import {
  mirrorSign,
  RAIDER_SIGN,
  TWIN_BADGE,
} from "../../ascendant-storm-twins-art";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { type Throw, thrownRound } from "../kit/thrown";
import type { Gone, Thing } from "../kit/vanished";
import {
  countdown,
  drawBattery,
  drawCheck,
  halfOf,
  signColor,
} from "./battery";
import { drawSparks } from "./current";
import { STORM } from "./palette";
import { type Point, raiderAt, TWIN_FEET, twinAt } from "./twins";

export const BURST_LIFE = 1.1;
/** How long a hoop that is knocked off is seen (s). */
export const HOOP_GONE = 0.7;
/** The lowest hoop, and how far apart they are (px up): under its face. */
const LOWEST = 7,
  APART = 9.5;
/** A dash of a tether, and the gap after it (px). */
const DASH = 14,
  GAP = 11;

export interface Hoop extends Thing {
  up: number;
}
/** The hoops still on this twin: just the hits it still needs. */
export function hoopsNow(stage: Stage): Hoop[] {
  const c = stage.state.raid!.stormMirror?.twins.find(
      (t) => t.id === stage.boss.id,
    ),
    left = c && stage.boss.hp > 0 ? Math.max(0, c.need - c.hits) : 0;
  return Array.from({ length: left }, (_, i) => ({
    key: `hoop-${i}`,
    kind: "hoop",
    x: stage.boss.x,
    y: stage.boss.y + TWIN_FEET,
    radius: 63,
    up: LOWEST + i * APART,
  }));
}
export function drawHoops(stage: Stage, hoops: readonly Hoop[]) {
  const m = stage.state.raid!.stormMirror;
  if (!m) return;
  const age = stage.time - m.startedAt;
  for (const [i, h] of hoops.entries()) {
    // They drop onto it one by one.
    const falls = stage.calm ? 1 : easeOut((age - i * 0.05) / 0.25),
      hum = Math.sin(stage.sway * 24 + i * 2) * 0.9;
    for (const [half, depth] of [
      ["hoop-0", stage.behindBoss()],
      ["hoop-1", stage.beforeBoss()],
    ] as const)
      stage.put(half, h.x + hum, h.y, h.up + 60 * (1 - falls), {
        alpha: smooth(falls * 3),
        depth,
      });
  }
}
/** Knocked off: it flies, tips over and rolls out. */
export function drawHoopGone(stage: Stage, g: Gone & Hoop) {
  // All of them at once: it was over, and they burst instead (below).
  if (!stage.state.raid!.stormMirror) return;
  const k = clamp(g.age / HOOP_GONE),
    a = hash(g.seed) * TAU,
    fly = stage.calm ? 0 : 1;
  stage.put(
    "hoop-1",
    g.x + Math.cos(a) * 120 * k * fly,
    g.y + Math.sin(a) * 60 * k * fly,
    Math.max(3, g.up + (190 * k - 290 * k * k) * fly),
    {
      scale: 1 + 0.12 * k,
      turn: (Math.cos(a) > 0 ? 1 : -1) * 2.4 * k * fly,
      alpha: 1 - smooth((k - 0.45) / 0.55),
    },
  );
}

/** Dashes of a raider's own current, running to the twin its hits empty. */
function tether(stage: Stage, from: Point, to: Point, sign: number) {
  const g = stage.fx.floorSolid,
    long = Math.hypot(to.x - from.x, to.y - from.y) || 1,
    [ux, uy] = [(to.x - from.x) / long, (to.y - from.y) / long],
    runs = (stage.sway * 46) % (DASH + GAP);
  for (const [width, color, alpha] of [
    [8, STORM.line, 0.5],
    [4, signColor(sign), 0.95],
  ]) {
    g.lineStyle(width, color, alpha);
    for (let s = 30 + runs; s < long - 58; s += DASH + GAP) {
      const e = Math.min(long - 58, s + DASH);
      g.lineBetween(
        from.x + ux * s,
        from.y + uy * s,
        from.x + ux * e,
        from.y + uy * e,
      );
    }
  }
}
/** Where a twin's half hangs: beside its head, its face clear (px). */
const BESIDE = { x: 92, y: -92, over: 70 };
/** Two signs with their countdowns, side by side (px). */
const SIGNS_APART = 76;
/** On the side away from the other twin; over its head as they pass. */
function besideHead(p: Point, other: Point | undefined): Point {
  const turn = smooth(((other?.x ?? p.x + 60) - p.x + 60) / 120) * Math.PI;
  return {
    x: p.x + BESIDE.x * Math.cos(turn),
    y: p.y + BESIDE.y - BESIDE.over * Math.sin(turn),
  };
}
/** Its own place, and over the front twin's sign where the two would meet. */
export function twinSignAt(p: Point, other: Point | undefined): Point {
  const own = besideHead(p, other);
  if (!other || p.y > other.y || (p.y === other.y && p.x > other.x)) return own;
  const front = besideHead(other, p),
    // It eases up well before they meet, and always far enough.
    near = Math.min(1, Math.abs(own.x - front.x) / (SIGNS_APART * 2.4)),
    clear = SIGNS_APART * (0.5 + 0.5 * Math.cos(Math.PI * near));
  return { x: own.x, y: Math.min(own.y, front.y - clear) };
}
/** Everybody's sign, and whom each has to hit (once, for both twins). */
export function drawMirrorSigns(stage: Stage, m: StormMirror) {
  const now = stage.state.time,
    left = (m.until - now) / Math.max(0.01, m.until - m.startedAt),
    age = now - m.startedAt;
  for (const s of m.signs) {
    const p = raiderAt(stage, s.playerId);
    if (!p) continue;
    const sign = mirrorSign(m, s.playerId, now)!,
      goal = m.twins.find((t) => t.sign !== sign && t.hits < t.need),
      body = goal && twinAt(stage, goal.id),
      x = p.x + RAIDER_SIGN.x,
      y = p.y + RAIDER_SIGN.y;
    if (body) tether(stage, p, body, sign);
    drawBattery(stage, halfOf(sign), x, y, { scale: 0.72, age });
    if (m.flipAt === undefined || now >= m.flipAt) continue;
    // Alone: the half it turns into, and how long until then.
    const nx = x + RAIDER_SIGN.r * 1.9 + 4;
    drawBattery(stage, halfOf(-sign), nx, y, { scale: 0.5, age });
    countdown(
      stage,
      nx,
      y,
      RAIDER_SIGN.r,
      (m.flipAt - now) / Math.max(0.01, m.flipAt - m.startedAt),
      STORM.cream,
    );
  }
  for (const t of m.twins) {
    const p = twinAt(stage, t.id);
    if (!p) continue;
    const other = m.twins.find((o) => o.id !== t.id),
      { x, y } = twinSignAt(p, other && twinAt(stage, other.id)),
      done = t.hits >= t.need;
    drawBattery(stage, halfOf(t.sign), x, y, {
      scale: 1.1,
      age,
      alpha: done ? 0.6 : 1,
    });
    if (done) drawCheck(stage, x + 24, y + 16);
    else countdown(stage, x, y, TWIN_BADGE.r + 8, left, STORM.cream);
  }
}

/** A twin left charged: its hoops burst out to the edge of the round, all of it. */
export function drawBurst(stage: Stage, hit: Landing<{ sparks: Throw[] }>) {
  const { cast: c, age, warning, kept } = hit;
  if (!warning?.overload) return;
  const g = stage.fx.floorSolid,
    hot = 1 - smooth(age / 0.5),
    left = 1 - smooth((age - 0.45) / 0.5),
    out = stage.calm ? 1 : easeOut(age / 0.22);
  g.fillStyle(STORM.copper[2], 0.5 * hot).fillCircle(c.x, c.y, c.radius);
  for (const at of stage.low ? [1] : [1, 0.66]) {
    const r = c.radius * at * (0.36 + 0.64 * out);
    for (const [width, color] of [
      [13, STORM.line],
      [9, STORM.copper[1]],
      [5, STORM.copper[2]],
    ])
      g.lineStyle(width, color, left).strokeCircle(c.x, c.y, r - 5);
    // Lit where it faces the light.
    g.lineStyle(3, STORM.copper[3], left)
      .beginPath()
      .arc(c.x, c.y, r - 7, TAU * 0.46, TAU * 0.82)
      .strokePath();
  }
  if (stage.calm) return;
  kept.sparks ??= thrownRound(
    c.x,
    c.y,
    50,
    stage.low ? 7 : 16,
    [160, 380],
    [90, 300],
    c.id,
  );
  drawSparks(stage, kept.sparks, age, 0.8, "both", 30);
}
/** The overload's warning is today's own: its copper glows at the feet. */
export function overloadWarning(stage: Stage, w: RaidWarning) {
  if (!w.overload) return;
  const k = stage.progress(w);
  for (const i of [0, 1])
    stage.put(`hoop-${i}`, w.x, w.y + TWIN_FEET, 14, {
      scale: 1 + 0.3 * k + 0.02 * Math.sin(stage.sway * 40) * k,
      alpha: smooth(k * 5),
      tint: 0xffffff,
      depth: i ? stage.beforeBoss() : stage.behindBoss(),
    });
}
