/**
 * The Promenade's own road, as places on the picture: the boulevard's
 * paving either side of the runway, and where on it a point lies.
 */
import { pointOn, roadYAt, type RoadBend } from "../../trail-layout";
import { TRAIL_H } from "../trail-frame";
import { roadHalf } from "../trail-placement";

/** The paving past the runway's edges, in painting units. */
export const PAVED = { far: 46, near: 56 } as const;
/** How far east a line going straight away from the eye leans, per unit up. */
export const LEAN = 0.8;

/** The road carried straight on `more` units past its end. */
export function runOn(bends: readonly RoadBend[], more: number): RoadBend[] {
  const last = bends[bends.length - 1];
  const [x, y] = pointOn(last, 1),
    far = more / TRAIL_H;
  const on = (t: number) => [x + far * t, y] as const;
  return [...bends, [on(0), on(1 / 3), on(2 / 3), on(1)]];
}

/** The runway's middle at x, in painting units (level past its end). */
export const middleAt = (bends: readonly RoadBend[], x: number) => {
  const end = bends[bends.length - 1][3][0];
  return roadYAt(bends, Math.min(x / TRAIL_H, end)) * TRAIL_H;
};

/** The boulevard's far and near edges at x. */
export function edgesAt(bends: readonly RoadBend[], x: number) {
  const y = middleAt(bends, x),
    half = roadHalf(y);
  return { far: y - half - PAVED.far, near: y + half + PAVED.near };
}
