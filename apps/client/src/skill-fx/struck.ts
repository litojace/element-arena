import type Phaser from "phaser";
import { fxFor } from "../fx-engine";
import type { Follow } from "../fx-kits";
import type { Pt } from "../ultimate-fx/solids";
import type { HitFx } from "./move";

/**
 * Whom a beam, or a magnet, has just hit. The server ends a beam at the edge
 * of whoever stops it, and tells of the blow as an event of its own (the
 * `hit`), in the same tick as the `beam`. The hit is noted here, so what is
 * drawn of the `beam` or `impact` can hold on to them as they are thrown back
 * or pulled in.
 */
export interface Struck extends Pt {
  at?: Follow;
  /** The scene's clock then (ms). */
  time: number;
}
const last = new WeakMap<Phaser.Scene, Struck>();
/** The two events of one shot are never further apart than this (ms). */
const SAME_SHOT = 60,
  /** From a blow's end to the middle of the biggest fighter it can hit (px). */
  NEAR = 80,
  /** How far past its end a beam follows whoever it threw back (px). */
  FOLLOWS = 90;

/** A blow's `hit`, noted for what holds on to whom it hit. */
export const noteStruck = (scene: Phaser.Scene, { x, y }: Pt, at?: Follow) =>
  void last.set(scene, { x, y, at, time: fxFor(scene).time });
/**
 * Whom the blow drawn from `since` (ms) at `spot` hit: known at once, or up
 * to `later` ms after it where the blow is drawn ahead of the server's word.
 */
export function struckNear(
  scene: Phaser.Scene,
  spot: Pt,
  since: number,
  later = SAME_SHOT,
): Struck | undefined {
  const hit = last.get(scene);
  return hit &&
    hit.time >= since - SAME_SHOT &&
    hit.time <= since + later &&
    Math.hypot(hit.x - spot.x, hit.y - spot.y) <= NEAR
    ? hit
    : undefined;
}
/** A beam's `hit`: noted for the beam, which draws the blow. */
export const drawnByBeam: HitFx = (scene, x, y, _color, _shot, at) =>
  noteStruck(scene, { x, y }, at);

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
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)],
    end = { x: from.x + cos * long, y: from.y + sin * long },
    hit = struckNear(scene, end, since);
  if (!hit) return long;
  const now = hit.at?.() ?? hit,
    along = (now.x - from.x) * cos + (now.y - from.y) * sin + deep;
  return Math.min(long + FOLLOWS, Math.max(long, along));
}
