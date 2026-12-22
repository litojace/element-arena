import type Phaser from "phaser";
import { clamp01 } from "../skins/fx-timing";
import type { Pt } from "./solids";

/**
 * Where the fighters are drawn right now, for snow, smoke and the like that
 * thins out round them instead of running over a face. The battle hands over
 * its own live map once (`knowFighters`); nothing is copied.
 */
const spots = new WeakMap<Phaser.Scene, ReadonlyMap<string, Pt>>();

export function knowFighters(
  scene: Phaser.Scene,
  positions: ReadonlyMap<string, Pt>,
) {
  spots.set(scene, positions);
}

/** About a body's width, from the middle of a fighter (world units). */
const BODY = 34;

/** How clear (x, y) is of every fighter: 0 on one, 1 from two bodies off. */
export function clearOfFighters(scene: Phaser.Scene, x: number, y: number) {
  let near = Infinity;
  for (const at of spots.get(scene)?.values() ?? [])
    near = Math.min(near, Math.hypot(at.x - x, at.y - y));
  return clamp01((near - BODY) / BODY);
}
