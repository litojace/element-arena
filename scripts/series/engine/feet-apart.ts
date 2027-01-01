/**
 * The feet of one who stands in profile. They are apart across its body too, so
 * on a floor that is seen from above the far sole is higher
 * in the picture than the near one. A pose that is drawn flat has both on one
 * line; a scene that wants them on its floor says so here.
 */
import { ANKLE_FLAT, HIPS, type LegPose } from "./legs";

/** From the middle of the near foot to the middle of the far one, straight
 *  away from us, in rig units. Its hips are twice that apart: with one foot
 *  ahead of the other, each is set down nearer to its own middle line. */
export const FEET_APART = HIPS.front;

/** `higher`: how much higher in the picture the floor is so far away from us
 *  than where it stands, both in rig units. The near foot stays. */
export const feetApart = (
  legs: readonly LegPose[],
  higher: (away: number) => number,
): LegPose[] => {
  const by = higher(FEET_APART);
  return legs.map((it) =>
    it.near ? it : { ...it, foot: { ...it.foot, y: it.foot.y - by } },
  );
};

/** A foot this near to flat on its ground, in rig units and radians, is on it. */
const FLAT = { up: 0.6, sole: 0.1 } as const;
/** How much higher in the picture the far sole is drawn than the near one, in
 *  rig units; none while one of them is off the ground or on its toes. The
 *  game's own legs, that no scene bends, have both on one line. */
export function farSoleHigher(legs?: readonly LegPose[]): number | undefined {
  if (!legs?.length) return 0;
  const near = legs.find((it) => it.near),
    far = legs.find((it) => !it.near);
  if (!near || !far || [near, far].some(isUp)) return undefined;
  const over = ({ foot, slopes = 0 }: LegPose) => foot.y - ANKLE_FLAT - slopes;
  if (Math.abs(over(near)) > FLAT.up) return undefined;
  return near.foot.y - far.foot.y;
}
const isUp = ({ down, sole = 0 }: LegPose) =>
  down === false || Math.abs(sole) > FLAT.sole;
