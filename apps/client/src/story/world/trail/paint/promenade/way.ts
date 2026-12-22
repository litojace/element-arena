/**
 * The Promenade's own road, as places on the picture: the boulevard's
 * paving either side of the runway, and where on it a point lies.
 */
import { roadYAt, type RoadBend } from "../../trail-layout";
import { TRAIL_H } from "../trail-frame";
import { roadHalf } from "../trail-placement";

/** The paving past the runway's edges, in painting units. */
export const PAVED = { far: 46, near: 56 } as const;
/** How far east a line going straight away from the eye leans, per unit up. */
export const LEAN = 0.8;

/** The runway's middle at x, in painting units. */
export const middleAt = (bends: readonly RoadBend[], x: number) =>
  roadYAt(bends, x / TRAIL_H) * TRAIL_H;

/** The boulevard's far and near edges at x. */
export function edgesAt(bends: readonly RoadBend[], x: number) {
  const y = middleAt(bends, x),
    half = roadHalf(y);
  return { far: y - half - PAVED.far, near: y + half + PAVED.near };
}
