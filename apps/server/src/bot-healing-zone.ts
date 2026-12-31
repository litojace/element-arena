import {
  CHARACTERS,
  RULES,
  fullHealthOf,
  type Ability,
  type Fighter,
  type Zone,
} from "../../../packages/shared/src/index.js";
import type { Arena } from "./simulation.js";
/**
 * How a bot uses a healing zone of its own side (owner, 27 Dec 2026: a
 * bot Sunbara opened its bath and walked straight out of it). Hurt, it
 * fights from inside, moving about within the circle, and a hurt teammate
 * walks into one that is near. It reads the zone's data (it heals, it is on
 * its side), never a champion, so a new healing zone needs nothing here.
 */

type Point = { x: number; y: number };
type Way = { dx: number; dy: number };
/** A zone that heals its owner's side each tick (a healing spring). */
export const heals = (a: Ability) => a.kind === "zone" && !!a.heal;
/** The most a zone pulls, in choosePath's points (keeping sight is 2.2). */
const PULL = 5;
/** Health share lost at which it pulls in full. */
const HURT = 0.4;
/** Healing left (a share of full health) that is worth the full pull. */
const WORTH = 0.02;
/** Farthest it walks to a zone, px from the rim; the pull fades on the way. */
const WALK = 360;
/** It turns back this far inside the rim, so it never dances on the edge. */
const RIM = 14;
/** One step of choosePath's sampled spots, px. */
const STEP = 70;
/** How much it likes to keep going the way it goes, so it walks, not trembles. */
const KEEP_GOING = 0.6;
/** A brawler this close past its reach is rushing a shooter: time to go. */
const RUSH = 70;

/** A healing zone worth being in, and how much it pulls right now. */
export interface HealingSpot {
  zone: Zone;
  pull: number;
}

/** How far `p` is outside the part of the zone a bot keeps to (0: inside). */
const outside = (z: Zone, p: Point) =>
  Math.max(
    0,
    Math.hypot(z.x - p.x, z.y - p.y) - (z.radius + RULES.radius - RIM),
  );
const brawler = (arena: Arena, p: Fighter) => {
  const { kind } = arena.kit(p).basic;
  return kind === "melee" || kind === "cone";
};

/** Is a rival brawler on this shooter, or about to be? */
export function rushed(arena: Arena, me: Fighter) {
  if (brawler(arena, me)) return false;
  return arena.players.some(
    (p) =>
      p.hp > 0 &&
      !p.out &&
      arena.rivals(p.id, me.id) &&
      brawler(arena, p) &&
      Math.hypot(p.x - me.x, p.y - me.y) <
        arena.kit(p).basic.range + RULES.radius + RUSH,
  );
}

/** Do hostile zones cover most of a circle, so there is nowhere in it to stand? */
export function covered(at: Point, radius: number, hostile: readonly Zone[]) {
  if (!hostile.length) return false;
  const r = radius * 0.6;
  const spots = [
    [0, 0],
    [r, 0],
    [-r, 0],
    [0, r],
    [0, -r],
  ].filter(([dx, dy]) =>
    hostile.some(
      (z) =>
        Math.hypot(z.x - at.x - dx, z.y - at.y - dy) < z.radius + RULES.radius,
    ),
  );
  return spots.length >= 3;
}

/** Health the zone still gives `me` once it gets there, as a share of its full health. */
function healingLeft(arena: Arena, me: Fighter, z: Zone, walk: number) {
  const a = z.ability,
    every = a.tickInterval ?? 0.5,
    from = Math.max(z.nextTick, arena.time + walk),
    ticks = Math.max(0, Math.ceil((z.until - from) / every)),
    each = (a.heal ?? 0) * (z.owner === me.id ? (a.selfHeal ?? 1) : 1),
    full = fullHealthOf(me, arena.mode, arena.players.length);
  return Math.min(ticks * each, full - me.hp) / full;
}

/**
 * The healing zone of its side this fighter should be in, if any. The pull
 * grows with how hurt it is and with the healing left, and fades with the
 * walk. None when a brawler is on it, or enemy zones cover the place.
 * `care` (0..1) is how well its level knows this.
 */
export function healingSpot(
  arena: Arena,
  me: Fighter,
  care: number,
  hostile: readonly Zone[],
): HealingSpot | undefined {
  const lost = 1 - me.hp / fullHealthOf(me, arena.mode, arena.players.length);
  if (!care || lost <= 0) return;
  const mine = arena.zones.filter(
    (z) =>
      heals(z.ability) &&
      z.until > arena.time &&
      (z.owner === me.id || !arena.rivals(z.owner, me.id)),
  );
  if (!mine.length || rushed(arena, me)) return;
  let best: HealingSpot | undefined;
  for (const zone of mine) {
    const gap = outside(zone, me);
    if (gap > WALK || (gap && !arena.lineClear(me, zone))) continue;
    if (covered(zone, zone.radius, hostile)) continue;
    const left = healingLeft(
      arena,
      me,
      zone,
      gap / CHARACTERS[me.character].speed,
    );
    const pull =
      care *
      PULL *
      Math.min(1, lost / HURT) *
      Math.min(1, left / WORTH) *
      (1 - gap / WALK);
    if (pull > 0 && (!best || pull > best.pull)) best = { zone, pull };
  }
  return best;
}

/**
 * What a step of `way` (to `at`) is worth for the healing: 0 inside, less
 * the farther out it ends, and a little for keeping on as it goes (`now`).
 */
export const healingScore = (
  spot: HealingSpot,
  at: Point,
  way: Way,
  now: Way,
) =>
  (-spot.pull * outside(spot.zone, at)) / STEP +
  KEEP_GOING * (way.dx * now.dx + way.dy * now.dy);

/**
 * Circling on (`way`) would soon carry it out, and the other way would keep
 * it well inside: time to turn round. Not where both ways lead out alike,
 * or it would turn back and forth on the spot.
 */
export function turnBack(spot: HealingSpot, me: Point, way: Way) {
  const out = (side: number) =>
    outside(spot.zone, {
      x: me.x + way.dx * STEP * side,
      y: me.y + way.dy * STEP * side,
    });
  return !outside(spot.zone, me) && out(1) > out(-1) + STEP / 3;
}
