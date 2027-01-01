/** Steps to the side of somebody who faces us, as its rig takes them. */
import { ANKLE_FLAT, HIPS, type LegPose } from "../../../engine/legs";
import { RIG_TALL } from "../../../engine/studio";
import { sideWay, type SideSteps } from "./side-way";

/** How far its feet are from its middle, and how high one goes, in rig units. */
const APART = 5.9,
  LIFTS = 3.2;

/** Where along it is at `t`, how its legs are, and how far into a step. */
export function sideSteps(way: SideSteps, t: number) {
  const { along, left, right, steps } = sideWay(way, t),
    leg = (side: 1 | -1, { at, up }: typeof left): LegPose => ({
      ...{ leg: side > 0 ? "legR" : "legL", toes: 0, knee: side > 0 ? -1 : 1 },
      hip: { x: side * APART, y: HIPS.up },
      foot: {
        x: side * APART + (at - along) * RIG_TALL,
        y: ANKLE_FLAT - LIFTS * up,
      },
    });
  return { along, steps, legs: [leg(-1, left), leg(1, right)] as const };
}
