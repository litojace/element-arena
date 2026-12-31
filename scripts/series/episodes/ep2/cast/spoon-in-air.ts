/** Cindrake's spoon out of its paw. */
import { newCanvas, put } from "../../../engine/paint";
import { hullOf } from "../../../engine/hull";
import { OUTSIDE } from "../../../props/spoon-form";
import { seenIn } from "../../../props/spoon-view";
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
    throws: (lens) => [shapeShadow(lens, at, spoonFromAbove(turn, roll))],
  };
}
/** Where its bowl begins, from its grip. */
const NECK = 21;
/** The same from right over it, about its middle: its handle and its bowl. */
function spoonFromAbove(turn: number, roll: number) {
  const see = seenIn({ turn, roll }),
    middle = see([-MIDDLE, 0, 0]);
  const part = (isIn: (along: number) => boolean) => {
    const spots = OUTSIDE.spots
      .flat()
      .filter(([along]) => isIn(along))
      .map(see);
    // (All of it is as high as its middle, for a shadow.)
    const up = -spots.reduce((sum, [, y]) => sum + y, 0) / spots.length;
    return hullOf(spots.map(([x, , near]) => ({ x, y: near }))).map(
      ({ x, y }) => [x - middle[0], up + middle[1], y - middle[2]] as const,
    );
  };
  return [part((along) => along <= NECK), part((along) => along >= NECK - 1)];
}
