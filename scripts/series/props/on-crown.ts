/**
 * Where the box stands on Voltkit's head: the numbers only, for scenes and
 * tests. props/box-on-head.ts draws it.
 */
import { clamp } from "../engine/time";

/** How high on it the box stands, against how tall it is. */
const ON_CROWN = 0.729;
/** From the side its crown goes ahead as far as it leans, this much of its
 *  height for each radian. */
const LEANS_AHEAD = 0.4;
/** One that goes to the left has it so much further ahead, against its own
 *  height: its number is on the ear's side. */
const TO_THE_LEFT = 0.085;
/** The box's foot on one that stands at `x`, `y` and is so `tall`, and leans
 *  so far to the picture's right, in radians. */
export const onCrown = (
  { x, y, tall }: { x: number; y: number; tall: number },
  leans = 0,
) => ({
  x: x + (LEANS_AHEAD * leans - TO_THE_LEFT * clamp(-leans * 8)) * tall,
  y: y - ON_CROWN * tall,
});
