/** Legs on their way from one pose to another, each foot by its own way. */
import type { LegPose } from "../../../engine/legs";
import { mix } from "../../../engine/time";

const spot = (a: LegPose["foot"], b: LegPose["foot"], k: number) => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
});
/** `k` of the way: the knees and toes are those of the pose it is nearer to. */
export function legsBetween(
  from: readonly LegPose[],
  to: readonly LegPose[],
  k: number,
): LegPose[] {
  return to.map((its) => {
    const was = from.find(({ leg }) => leg === its.leg);
    if (!was)
      throw new Error(`Legs between two poses: the first has no ${its.leg}`);
    return {
      ...(k < 0.5 ? was : its),
      hip: spot(was.hip, its.hip, k),
      foot: spot(was.foot, its.foot, k),
      sole: mix(was.sole ?? 0, its.sole ?? 0, k),
      down: false,
    };
  });
}
/** Both legs paddle: each goes to the other's place and back. */
export const paddling = (legs: readonly LegPose[], t: number, speed: number) =>
  legs.map((it, i) => {
    const other = legs[1 - i],
      k = 0.5 - 0.5 * Math.cos(t * speed);
    return {
      ...it,
      foot: spot(it.foot, other.foot, k * 0.85),
      sole: mix(it.sole ?? 0, other.sole ?? 0, k * 0.85),
    };
  });
