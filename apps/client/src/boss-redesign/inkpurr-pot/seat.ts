// The two spaces this Inkpurr lives in. He is modeled on the floor: the
// origin under him, y up. The battle hangs a body's pieces about its middle,
// HOVER over the floor, so a painted piece is moved there and to size.
import type { Ctx } from "../kit/brush";
import { VIEWS, vec, type Pt, type Vec, type View } from "../kit/view";

/** The battle's middle of a body, over its floor (boss-inkpurr.ts). */
export const HOVER = 94;
/** The battle's units to one of his. */
export const SIZE = 0.82;

/** A point of his in the battle's units, about the body's middle. */
export const seated = (view: View, p: Vec): Pt => {
  const at = view.at(p);
  return { x: at.x * SIZE, y: at.y * SIZE + HOVER };
};
/** Paint in his own space on a piece whose joint is at `p` of the battle's. */
export function atJoint(ctx: Ctx, p: Pt, paint: () => void) {
  ctx.save();
  ctx.translate(-p.x, HOVER - p.y);
  ctx.scale(SIZE, SIZE);
  paint();
  ctx.restore();
}
/** The body point a view shows `x` across and `z` towards us, at height `y`. */
export function facingUs(view: number, x: number, y: number, z: number): Vec {
  const c = Math.cos(VIEWS[view].yaw),
    s = Math.sin(VIEWS[view].yaw);
  return vec(x * c - z * s, y, x * s + z * c);
}
/** From behind (¾ and full): no face shows. */
export const fromBehind = (view: number) => view > 2;
