import {
  RULES,
  fullHealthOf,
  type Ability,
  type Fighter,
  type Zone,
} from "../../../packages/shared/src/index.js";
import { heals } from "./bot-healing-zone.js";
import type { Arena } from "./simulation.js";
/**
 * How a bot answers a hurt rival that sits in a healing zone of its side
 * (27 Dec 2026: once bots stayed in their bath, three rivals in a
 * free-for-all let one heal there in peace). A person sees somebody who
 * will not leave a marked circle: goes for them, and drops area skills
 * into it. It reads the zone's data, never a champion. `care` (0..1) is
 * Profile.healingZones: who knows how to use a bath knows how to break one.
 */

type Point = { x: number; y: number };
/** With several rivals: how much nearer (px) one in its bath counts. */
const GO_FOR = 160;
/** How much more an area skill is worth against one. */
const AREA_WORTH = 0.8;
/** How far toward the zone's middle such a skill is aimed. */
const TO_MIDDLE = 0.4;
/** Too little of the zone left (s) for the answer to land in time. */
const TOO_LATE = 0.5;
/** Blasts this big (px) cover enough of a circle to be worth dropping in it. */
const BIG = 80;

/** The healing zone this hurt fighter is healing in, if any. */
export function bathOf(arena: Arena, p: Fighter): Zone | undefined {
  if (p.hp >= fullHealthOf(p, arena.mode, arena.players.length)) return;
  return arena.zones.find(
    (z) =>
      heals(z.ability) &&
      z.until > arena.time + TOO_LATE &&
      (z.owner === p.id || !arena.rivals(z.owner, p.id)) &&
      Math.hypot(z.x - p.x, z.y - p.y) < z.radius + RULES.radius,
  );
}

/** A skill whose damage lands on a whole area put down at the aim. */
export const landsOnArea = (a: Ability) =>
  a.damage > 0 &&
  a.range > 0 &&
  !a.rod &&
  ((["zone", "garden", "steer"].includes(a.kind) && a.radius >= BIG) ||
    (["leap", "lure", "creep"].includes(a.kind) &&
      Math.max(a.radius, a.explosion ?? 0) >= BIG));

/** What a rival in its bath takes off its distance when a target is picked, px. */
export const goForIt = (arena: Arena, p: Fighter, care: number) =>
  care && bathOf(arena, p) ? GO_FOR * care : 0;

/** What an area skill's score is multiplied by against `enemy`. */
export const areaWorth = (
  arena: Arena,
  enemy: Fighter,
  a: Ability,
  care: number,
) =>
  care && landsOnArea(a) && bathOf(arena, enemy) ? 1 + AREA_WORTH * care : 1;

/** Where to put an area skill: toward the middle of the circle it stays in. */
export function intoBath(
  arena: Arena,
  enemy: Fighter,
  a: Ability,
  at: Point,
  care: number,
): Point {
  const zone = care && landsOnArea(a) ? bathOf(arena, enemy) : undefined;
  if (!zone) return at;
  const k = TO_MIDDLE * care;
  return { x: at.x + (zone.x - at.x) * k, y: at.y + (zone.y - at.y) * k };
}
