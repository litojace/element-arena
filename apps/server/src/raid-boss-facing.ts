/**
 * The way a raid boss is shown to face: its current target.
 *
 * The simulation turns every fighter to its input's aim, and a boss's input
 * is blank, which aims at the court's middle: a boss below it stood with its
 * back to the raiders. That angle stays as it is, since a hit reads it
 * (Eyespot Flash stuns whoever looks at Lumoth). What the raiders are sent
 * is this one (RaidArena.snapshot): it only shows, and no rule reads it.
 */
import type { Fighter } from "../../../packages/shared/src/index.js";

/** Radians a second: a half turn takes about seven ticks. */
const TURN_SPEED = 14;
/** A target this near (px) stands under the boss: turning to it would spin. */
const UNDERFOOT = 90;
/** It lets its target step this far to a side (radians) before it turns. */
const PLAY = 0.3;

/**
 * The way each boss is shown to face (radians), by its id, from its first
 * target on: plain data, so a room can be copied.
 */
export type BossFacings = Record<string, number>;

/** The boss's own angle, unless it has faced a target. */
export const shownAngle = (facings: BossFacings, boss: Fighter) =>
  facings[boss.id] ?? boss.angle;

const wrapped = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

/** Turn `from` the short way until `to` is within PLAY, by `most` at the furthest. */
function turn(from: number, to: number, most: number) {
  const off = wrapped(to - from),
    left = Math.abs(off) - PLAY;
  if (left <= 0) return from;
  return wrapped(from + Math.sign(off) * Math.min(left, most));
}

/** One tick of turning to `target`; with none, or one underfoot, it holds. */
export function faceTarget(
  facings: BossFacings,
  boss: Fighter,
  target: { x: number; y: number } | undefined,
  dt: number,
) {
  if (!target) return;
  const dx = target.x - boss.x,
    dy = target.y - boss.y,
    from = shownAngle(facings, boss);
  facings[boss.id] =
    Math.hypot(dx, dy) < UNDERFOOT
      ? from
      : turn(from, Math.atan2(dy, dx), TURN_SPEED * dt);
}

/** Its own angle for this tick: a charge's lane, a story phase's pose. */
export function faceAsMoved(facings: BossFacings, boss: Fighter) {
  if (boss.id in facings) facings[boss.id] = boss.angle;
}

/** The fighters as the raiders see them: each boss turned the way it faces. */
export const showFacings = (facings: BossFacings, players: Fighter[]) =>
  players.map((p) =>
    p.raidBoss ? { ...p, angle: shownAngle(facings, p) } : p,
  );
