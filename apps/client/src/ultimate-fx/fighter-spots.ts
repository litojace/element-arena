import { inBackOf } from "../fx-bits/around";
import { clamp01 } from "../skins/fx-timing";
import type { Pt } from "./solids";

/** About a body's width, from the middle of a fighter (world units). */
const BODY = 34;

/**
 * How clear (x, y) is of every fighter: 0 on one, 1 from two bodies off. Snow,
 * smoke and the like thin out by it instead of running over a face. Asked for
 * every flake: list `fx.fighters()` once for all of them.
 */
export function clearOfFighters(fighters: readonly Pt[], x: number, y: number) {
  let near = Infinity;
  for (const at of fighters) {
    const dx = at.x - x,
      dy = at.y - y;
    near = Math.min(near, dx * dx + dy * dy);
  }
  return clamp01((Math.sqrt(near) - BODY) / BODY);
}

/** A fighter's own size round its middle: half its width, up, and down. */
const FIGHTER = { half: 24, up: 48, down: 21 };
/** What a tall thing covers on the court. */
export interface Cover {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
/**
 * Where to stand (`fx.stand`) a solid thing whose foot is at `foot`, so that
 * it hides no one: it goes behind every fighter it would be drawn over. They
 * change places as they begin to touch, so nothing is seen to jump.
 */
export function standHidingNoOne(
  fighters: Iterable<Pt>,
  foot: number,
  over: Cover,
) {
  let y = foot;
  for (const at of fighters)
    if (
      at.x + FIGHTER.half > over.left &&
      at.x - FIGHTER.half < over.right &&
      at.y + FIGHTER.down > over.top &&
      at.y - FIGHTER.up < over.bottom
    )
      y = Math.min(y, inBackOf(at.y));
  return y;
}
