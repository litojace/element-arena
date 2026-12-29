/** Light on the box: from above, a little to the left and from our side, as on
 *  everything in the films. Its sides are painted as they look when the box
 *  stands with its front to us; turned, each gets lighter or darker. */
import type { Spot3 } from "./box-view";

/** Toward the light, in the room: right, up, away. */
const SUN: Spot3 = [-0.35, 0.75, -0.56];
/** How lit the front is, and the lid, as they are painted. */
export const PAINTED = { upright: 0.56, flat: 0.75 } as const;
const DARKEST = 0.44,
  BRIGHTEST = 0.3;

/** How lit a side is that looks that way in the room, the whole of it then
 *  turned by `roll` radians (as the picture is: to its right). */
export function litBy([right, up, away]: Spot3, roll = 0) {
  const x = right * Math.cos(roll) + up * Math.sin(roll),
    y = up * Math.cos(roll) - right * Math.sin(roll);
  return x * SUN[0] + y * SUN[1] + away * SUN[2];
}
/** What to lay on a side painted for `painted` that is `lit` so. */
export const shadeFor = (lit: number, painted: number) => {
  const more = lit - painted;
  return more < 0
    ? `rgba(44,20,8,${Math.min(DARKEST, -more * 0.4).toFixed(3)})`
    : `rgba(255,238,206,${Math.min(BRIGHTEST, more * 0.35).toFixed(3)})`;
};
