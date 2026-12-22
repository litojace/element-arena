import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";

const usualReach = (a: Ability) => a.explosion ?? 160;

/**
 * How far a Radiant Flare's burst reaches. A Kindled flare draws in and
 * bursts wider, by the same share (COMBOS.lumoth.radius), but a snapshot
 * names a zone's ability by id, so its `explosion` arrives at the usual
 * size. The zone's own radius is the real one: the burst is scaled from it.
 */
export const flareReach = (z: Zone) =>
  (usualReach(z.ability) * z.radius) / z.ability.radius;

/**
 * A flare and its burst are the same one within this many px: the zone's
 * place and the event's are rounded on their way here.
 */
const SAME_SPOT = 6;
/** The flares seen hanging lately, newest last. */
const hanging = new WeakMap<
  Phaser.Scene,
  { x: number; y: number; reach: number }[]
>();

/** Remember a hanging flare's reach: the burst's event says no size. */
export function noteFlare(scene: Phaser.Scene, z: Zone) {
  const others = (hanging.get(scene) ?? []).filter(
    (f) => Math.hypot(f.x - z.x, f.y - z.y) > SAME_SPOT,
  );
  hanging.set(
    scene,
    [...others, { x: z.x, y: z.y, reach: flareReach(z) }].slice(-8),
  );
}
/** The reach of the flare bursting at a spot: the one that hung there. */
export const burstReach = (
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
) =>
  hanging.get(scene)?.find((f) => Math.hypot(f.x - x, f.y - y) <= SAME_SPOT)
    ?.reach ?? usualReach(a);
