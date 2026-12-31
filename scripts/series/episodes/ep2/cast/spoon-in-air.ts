/** Cindrake's spoon out of its paw. */
import { newCanvas, put } from "../../../engine/paint";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { shapeShadow } from "../kitchen/shape-shadow";
import { standing } from "../kitchen/surfaces";
import { spoonPicture } from "./spoon-picture";

/** What it turns about, from its grip, in cm: less is toward its bowl. */
export const MIDDLE = -17.5;
/** So far round it a picture of it goes. */
const REACH = 56,
  DENSE = 10;

/** Turning in the air about its middle, `turn` in degrees, and rolled about its
 *  handle by `roll`: one that comes down goes over from its open side to us to
 *  its open side up (props/spoon-view.ts, lyingView). */
export function spoonInAir(at: Place, turn: number, roll = 0): InRoom {
  const { canvas, c } = newCanvas(2 * REACH * DENSE, 2 * REACH * DENSE),
    way = (turn * Math.PI) / 180;
  c.scale(DENSE, DENSE);
  c.translate(REACH + MIDDLE * Math.sin(way), REACH - MIDDLE * Math.cos(way));
  put(c, spoonPicture({ turn, roll }));
  const art = {
    ...{ canvas, x: -REACH, y: -REACH, w: 2 * REACH, h: 2 * REACH },
  };
  return {
    ...{ at, shadow: [0, 0], lights: [] },
    surfaces: (lens) => [standing(lens, art, at)],
    throws: (lens) => shapeShadow(lens, at, spoonFromAbove(turn)),
  };
}
/** The same from right over it, about its middle: a thin handle and a longer,
 *  rounder bowl, as long as it leans. */
function spoonFromAbove(turn: number) {
  const way = (turn * Math.PI) / 180,
    { bowl, handle } = FROM_ABOVE;
  // (`along` from the handle's end to the bowl's.)
  const spot = (along: number, near: number) =>
    [along * Math.sin(way), along * Math.cos(way), near] as const;
  return [
    [
      ...[spot(handle.from, -handle.half), spot(bowl.middle, -handle.half)],
      ...[spot(bowl.middle, handle.half), spot(handle.from, handle.half)],
    ],
    Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * 2 * Math.PI;
      return spot(
        bowl.middle + bowl.long * Math.cos(a),
        bowl.half * Math.sin(a),
      );
    }),
  ];
}
/** In cm from its middle. */
const FROM_ABOVE = {
  handle: { from: -24, half: 1.9 },
  bowl: { middle: 11, long: 11.5, half: 5.5 },
} as const;
