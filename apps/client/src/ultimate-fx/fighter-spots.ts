import { clamp01 } from "../skins/fx-timing";
import type { Pt } from "./solids";

/** About a body's width, from the middle of a fighter (world units). */
const BODY = 34;

/**
 * How clear (x, y) is of every fighter (`fx.fighters()`): 0 on one, 1 from two
 * bodies off. Snow, smoke and the like thin out by it instead of running over
 * a face.
 */
export function clearOfFighters(fighters: Iterable<Pt>, x: number, y: number) {
  let near = Infinity;
  for (const at of fighters)
    near = Math.min(near, Math.hypot(at.x - x, at.y - y));
  return clamp01((near - BODY) / BODY);
}
