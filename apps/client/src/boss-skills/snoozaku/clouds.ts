// Snoozaku's world, shared by its attacks: puffs and bursts of cloud, the
// storm they turn to, Zs, down from a pillow, and the lamps that are stars.
import { SNOOZAKU_FEET } from "../../boss-snoozaku";
import { bossAnchors } from "../../boss-anchors/boss-anchors";
import { trunkTip } from "../../snoozaku-attack-fx";
import { clamp, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import { seenFromBehind } from "../kit/facing";
import type { Point } from "../kit/plain";
import { LYING, type Put, type Stage } from "../kit/stage";
import { flight, type Throw } from "../kit/thrown";
import { breathAt } from "./breath-path";
import { DREAM } from "./palette";

/** A place on its body: over the body, or behind it on the side turned away. */
export interface OnBody {
  x: number;
  /** The floor under it, and how far over that floor it is (px). */
  ground: number;
  up: number;
  body: "over" | "behind";
}
function onBody(stage: Stage, at: Point, away: boolean): OnBody {
  const ground = stage.boss.y + SNOOZAKU_FEET;
  return {
    x: at.x,
    ground,
    up: ground - at.y,
    body: away ? "behind" : "over",
  };
}
/** Where its breath comes out: its mouth (version 1's: its trunk's tip). */
export function mouthOf(stage: Stage): OnBody {
  const { boss, fx } = stage,
    parts = bossAnchors(fx.scene, "somnara");
  return onBody(
    stage,
    parts?.mouth ?? trunkTip(boss),
    parts ? seenFromBehind(parts) : Math.sin(boss.angle ?? 0) < -0.35,
  );
}
/** Where its dreams come from: over the net it caught them in, or its mouth. */
export function netOf(stage: Stage): OnBody {
  const net = bossAnchors(stage.fx.scene, "somnara")?.net;
  // (The net hangs over its body, seen from every side.)
  return net ? onBody(stage, net, false) : mouthOf(stage);
}
/** Its weak point, its lamp (version 1's: its star-heart), where a solved dream's stars go. */
export function heartOf(stage: Stage): OnBody {
  const { boss, fx } = stage,
    parts = bossAnchors(fx.scene, "somnara");
  return parts
    ? onBody(stage, parts.core, seenFromBehind(parts))
    : onBody(stage, { x: boss.x, y: boss.y + SNOOZAKU_FEET - 46 }, false);
}
/** One round puff of cloud (at scale 1 it is about 75 px wide). */
export const drawPuff = (
  stage: Stage,
  x: number,
  y: number,
  up: number,
  seed: number,
  o: Put,
) => {
  if ((o.alpha ?? 1) > 0.01 && (o.scale ?? 1) > 0.03)
    stage.put(`puff-${Math.floor(hash(seed) * 3)}`, x, y, up, {
      flip: hash(seed + 1) > 0.5,
      ...o,
    });
};
/** How far the burst reaches as painted (px), and when each picture shows (0 to 1). */
const REACH = 100,
  SHOWS = [0, 0.14, 0.32, 0.54, 0.76];
/** Cloud knocked flat, out to `radius`, over its life `u` (0 to 1), `up` px off the floor. */
export function drawPoof(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  u: number,
  { up = 0, ...o }: Put & { up?: number } = {},
) {
  if (u < 0 || u >= 1) return;
  let i = SHOWS.length - 1;
  while (i > 0 && u < SHOWS[i]) i--;
  stage.put(`poof-${i}`, x, y, up, {
    scale: (radius / REACH) * (1 + (u - SHOWS[i]) * 0.25),
    ...o,
    alpha: (o.alpha ?? 1) * smooth(u / 0.06) * smooth((1 - u) / 0.35),
  });
}
export interface Round {
  x: number;
  y: number;
  radius: number;
}
/** The clear middle of the dark in its picture (px). */
const GLOOM_EYE = 100;
/**
 * The dark round the eye of a storm, thinning as it goes out: one still picture,
 * so the mood costs one draw. It stays close to the eye: the song's wash lies
 * over the whole court (raid-somnara-art.ts), and two layers that wide made the
 * slowest frames an eighth slower. None on Low.
 */
export function drawGloom(stage: Stage, eye: Round, alpha: number) {
  if (stage.low || alpha <= 0.01) return;
  stage.put("gloom-0", eye.x, eye.y, 0, {
    scale: eye.radius / GLOOM_EYE,
    alpha,
    tint: DREAM.night[0],
    clear: true,
    depth: LYING,
  });
}
/** Clouds that roll out over the court from (x, y), a ring of them. */
export function drawRollOut(
  stage: Stage,
  x: number,
  y: number,
  /** How far they roll (px), and how far along they are (0 to 1). */
  reach: readonly [number, number],
  u: number,
  o: {
    count: number;
    /** Their size as they start and as they end. */
    size: readonly [number, number];
    tint?: number;
    seed: number;
    /** How much of one is seen where it is, at its scale (0 to 1). */
    seen?: (x: number, y: number, scale: number) => number;
  },
) {
  if (u <= 0 || u >= 1) return;
  const r = mix(...reach, easeOut(u) * 0.6 + u * 0.4);
  for (let i = 0; i < o.count; i++) {
    const s = o.seed + i * 7,
      a = ((i + 0.4 * hash(s)) / o.count + hash(o.seed)) * TAU,
      far = r * (0.93 + 0.14 * hash(s + 4)),
      px = x + Math.cos(a) * far,
      py = y + Math.sin(a) * far;
    if (!stage.sees(px, py, 80, 100)) continue;
    const scale = mix(...o.size, u) * (0.8 + 0.4 * hash(s + 3));
    drawPuff(stage, px, py, 5 * Math.sin(u * 9 + s), s, {
      scale,
      alpha:
        smooth(u / 0.1) *
        smooth((1 - u) / 0.4) *
        (o.seen?.(px, py, scale) ?? 1),
      tint: o.tint,
    });
  }
}
/** Things that leave a place and rise, one after another: Zs and notes. */
export function drawRising(
  stage: Stage,
  from: OnBody,
  age: number,
  o: {
    picture: (i: number) => string;
    count: number;
    /** How far it goes, up and out (px), how long it takes, how big it gets. */
    high: number;
    out: number;
    life: number;
    scale: number;
    way: number;
  },
) {
  for (let i = 0; i < o.count; i++) {
    const u = (age - (i * o.life * 0.75) / Math.max(1, o.count - 1)) / o.life;
    if (u <= 0 || u >= 1) continue;
    const s = i * 7 + 3,
      way = o.way + ((i % 3) - 1) * 0.75 + (hash(s) - 0.5) * 0.5;
    stage.put(
      o.picture(i),
      from.x + Math.cos(way) * o.out * u,
      from.ground + Math.sin(way) * o.out * 0.5 * u,
      from.up + o.high * u + 5 * Math.sin(u * 9 + s),
      {
        scale: o.scale * (0.35 + 0.65 * smooth(u * 1.6)),
        turn: 0.18 * Math.sin(u * 7 + s),
        alpha: smooth(u / 0.15) * smooth((1 - u) / 0.35),
        clear: true,
        body: from.body,
      },
    );
  }
}
/** Which side it breathes out on: away from its lamp, where its cap hangs. */
function breathSide(stage: Stage): 1 | -1 {
  const parts = bossAnchors(stage.fx.scene, "somnara");
  if (parts) return parts.core.x > parts.head.x ? -1 : 1;
  return Math.cos(stage.boss.angle ?? 0) < 0 ? -1 : 1;
}
/** What it breathes out, one after another: Zs and notes, clear of its eyes (breath-path.ts). */
export function drawBreath(
  stage: Stage,
  age: number,
  o: {
    picture: (i: number) => string;
    count: number;
    /** How far past its cheek, and how far up, they end (px). */
    far: number;
    high: number;
    life: number;
    scale: number;
  },
) {
  const from = mouthOf(stage),
    side = breathSide(stage);
  for (let i = 0; i < o.count; i++) {
    const u = (age - (i * o.life * 0.75) / Math.max(1, o.count - 1)) / o.life;
    if (u <= 0 || u >= 1) continue;
    const s = i * 7 + 3,
      at = breathAt(u, o.far * (0.7 + 0.3 * (i % 3)), o.high);
    stage.put(
      o.picture(i),
      from.x + side * at.out,
      from.ground,
      from.up + at.up,
      {
        scale: o.scale * at.size,
        turn: 0.18 * Math.sin(u * 7 + s),
        alpha: smooth(u / 0.15) * smooth((1 - u) / 0.35),
        clear: true,
        body: from.body,
      },
    );
  }
}
/** Down thrown up out of a pillow: up at once, and slowly back, swaying. */
export function drawDown(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  age: number,
  count: number,
  seed: number,
  life = 1.2,
) {
  const u = age / life;
  if (stage.calm || u <= 0 || u >= 1) return;
  for (let i = 0; i < count; i++) {
    const s = seed + i * 11,
      a = ((i + hash(s)) / count) * TAU,
      far = radius * (0.35 + 0.65 * hash(s + 1)) * smooth(u * 3),
      top = 34 + 60 * hash(s + 2),
      up = top * (u < 0.22 ? smooth(u / 0.22) : 1 - 0.8 * ((u - 0.22) / 0.78));
    stage.put(
      `down-${i % 2}`,
      x + Math.cos(a) * far + 9 * Math.sin(u * 8 + s),
      y + Math.sin(a) * far * 0.8,
      up,
      {
        scale: 0.62 + 0.3 * hash(s + 3),
        turn: 0.7 * Math.sin(u * 8 + s + 1),
        alpha: smooth((1 - u) / 0.3),
        clear: true,
      },
    );
  }
}
/** Small stars of light thrown out of something, falling as they go out. */
export function drawSparks(
  stage: Stage,
  thrown: readonly Throw[],
  age: number,
  life = 0.8,
) {
  const u = clamp(age / life);
  if (stage.calm || age < 0 || u >= 1) return;
  const { solid } = stage.fx;
  for (const t of thrown) {
    const at = flight(t, age),
      r = (3.4 + 3.6 * hash(t.seed + 6)) * (1 - 0.6 * u),
      y = at.y - at.up,
      turn = hash(t.seed) * TAU + at.turn * 0.4;
    for (const [size, color] of [
      [r + 1.4, DREAM.gold[0]],
      [r, hash(t.seed + 7) > 0.4 ? DREAM.gold[2] : DREAM.gold[3]],
    ])
      solid
        .fillStyle(color, 1 - smooth((u - 0.5) / 0.5))
        .fillPoints(sparkle(at.x, y, size, turn), true);
  }
}
/** A star of four points. */
export const sparkle = (x: number, y: number, r: number, turn: number) =>
  Array.from({ length: 8 }, (_, i) => {
    const a = turn + (i * Math.PI) / 4,
      far = i % 2 ? r * 0.36 : r;
    return { x: x + Math.cos(a) * far, y: y + Math.sin(a) * far };
  });
/** A star as it turns in the air (four pictures to a fifth of a turn). */
export const turning = (time: number, seed: number) =>
  `star-${Math.floor(time * 14 + hash(seed) * 4) % 4}`;
