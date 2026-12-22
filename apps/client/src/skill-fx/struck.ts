import type Phaser from "phaser";
import { fxFor } from "../fx-engine";
import type { Follow } from "../fx-kits";
import type { Pt } from "../ultimate-fx/solids";
import type { HitFx } from "./move";

/**
 * Whom a beam has just hit. The server ends a beam at the edge of whoever
 * stops it, and tells of the blow as an event of its own (the `hit`), in the
 * same tick as the `beam`. The hit is noted here, so the beam can be drawn
 * into them and stay in them as they are thrown back.
 */
interface Struck extends Pt {
  at?: Follow;
  /** The scene's clock then (ms). */
  time: number;
}
const last = new WeakMap<Phaser.Scene, Struck>();
/** The two events of one shot are never further apart than this (ms). */
const SAME_SHOT = 60,
  /** From a beam's end to the middle of the biggest fighter it can hit (px). */
  NEAR = 80,
  /** How far past its end a beam follows whoever it threw back (px). */
  FOLLOWS = 90;

/** A beam's `hit`: noted for the beam, which draws the blow. */
export const drawnByBeam: HitFx = (scene, x, y, _color, _shot, at) => {
  last.set(scene, { x, y, at, time: fxFor(scene).time });
};

/**
 * How far from `from` the tip of a beam fired at `since` (ms) is drawn:
 * `deep` px past the middle of whoever it hit, or at `long`, where it ended.
 */
export function reachInto(
  scene: Phaser.Scene,
  from: Pt,
  angle: number,
  long: number,
  since: number,
  deep = 4,
) {
  const hit = last.get(scene),
    [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  if (
    !hit ||
    Math.abs(hit.time - since) > SAME_SHOT ||
    Math.hypot(hit.x - from.x - cos * long, hit.y - from.y - sin * long) > NEAR
  )
    return long;
  const now = hit.at?.() ?? hit,
    along = (now.x - from.x) * cos + (now.y - from.y) * sin + deep;
  return Math.min(long + FOLLOWS, Math.max(long, along));
}
