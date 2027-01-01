/** What the push along the bench has left when the box is at `box`, its middle:
 *  one function for every shot and every lens. Numbers only; they are painted in
 *  kitchen/push-track.ts. */
import { clamp, ease } from "../../../engine/time";
import { CINDRAKE_BEHIND, heelOf, ONE_SHOVE } from "../cast/push-places";
import { BOX } from "../kitchen-map";
import { PUSHED } from "./pushed";

const HALF = BOX.wide / 2;
/** How many Cindrake makes with nobody against it, in 30 and in 31. */
export const ALONE = 2,
  LIGHT = 2;
/** The box's back edge when Cindrake begins to push, in 30. */
export const TRACK_STARTS = PUSHED[27] + HALF;
/** Its middle when Voltkit's heels come down before it, in 31: so many light
 *  shoves on, those of 30 and the first ones of 31. */
export const HEELS_LAND = PUSHED[27] - (ALONE + LIGHT) * ONE_SHOVE;
/** From Cindrake's hips to the foot it sets down, by turns the near one, the far
 *  one; and how far those are from the lane, in units. */
const FEET = [
  { behind: 0.03, y: 0.045 },
  { behind: -0.06, y: -0.045 },
] as const;
/** The way its heels plow before the ridge behind them is as high as an ankle,
 *  and the box before the heap in front of it is; what they are at first, and
 *  the way in which each comes to that from nothing: none is there at once. */
const GROWS = { ridge: 1.55, heap: 1.8, first: 0.35, comes: 0.12 } as const;

export interface PushMarks {
  /** Where the box began and is now: its back edge. */
  from: number;
  to: number;
  /** Its front edge: the ridges go on along its sides as far as that. */
  front: number;
  /** Where each foot of Cindrake came down, from the lane. */
  feet: readonly { x: number; y: number }[];
  /** Voltkit's grooves, from its heels to where it landed or the box is. */
  heels?: { from: number; to: number; big: number };
  /** The heap before the box, 0 to 1. */
  heap: number;
}
const grown = (way: number, whole: number) =>
  GROWS.first * ease(way, 0, GROWS.comes) +
  (1 - GROWS.first) * clamp(way / whole);
export function pushMarks(box: number): PushMarks {
  const way = Math.max(0, PUSHED[27] - box),
    front = box - HALF,
    heel = heelOf(box).x,
    landed = heelOf(HEELS_LAND).x,
    // (The first foot stands there already as the first shove begins.)
    shoves = Math.floor(way / ONE_SHOVE + 1e-6);
  return {
    ...{ from: TRACK_STARTS, to: box + HALF, front },
    feet: Array.from({ length: way ? shoves + 1 : 0 }, (_, i) => {
      const { behind, y } = FEET[i % 2];
      return {
        x: PUSHED[27] - i * ONE_SHOVE + CINDRAKE_BEHIND + behind,
        y,
      };
    }),
    heels:
      box <= HEELS_LAND + 1e-6
        ? {
            from: heel,
            to: Math.max(heel, Math.min(landed, front)),
            big: grown(HEELS_LAND - box, GROWS.ridge),
          }
        : undefined,
    heap: way ? grown(way, GROWS.heap) : 0,
  };
}
