/**
 * Where the box stands on Voltkit's head, and how far its ears are pushed: the
 * numbers only, for scenes and tests. props/box-on-head.ts draws it.
 */
import { clamp } from "../engine/time";

/** How high on it the box stands, against how tall it is. */
const ON_CROWN = 0.735;
/** From the side its crown goes ahead as far as it leans, this much of its
 *  height for each radian. */
const LEANS_AHEAD = 0.4;
/** One that goes to the left has it so much further ahead, against its own
 *  height: its number is on the ear's side. */
const TO_THE_LEFT = 0.085;
/** How far both ears are pressed outward, from the front, in radians. */
export const EARS_OUT = 0.95;

/** The near ear beside it, which gives a little with each step: its `swing`. To
 *  the left the number is by that ear: it is pushed clear of it. */
export const nearEar = (swing: number, left = false) => ({
  near: (left ? 0.95 : 0.16) + 0.05 * swing,
});
/** The box's foot on one that stands at `x`, `y` and is so `tall`, and leans
 *  so far to the picture's right, in radians. */
export const onCrown = (
  { x, y, tall }: { x: number; y: number; tall: number },
  leans = 0,
) => ({
  x: x + (LEANS_AHEAD * leans - TO_THE_LEFT * clamp(-leans * 8)) * tall,
  y: y - ON_CROWN * tall,
});
