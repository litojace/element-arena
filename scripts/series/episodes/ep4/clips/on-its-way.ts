/** Legs that belong to the ice they walk on (engine/gait.ts), for any of the
 *  cast on its way along the lake. */
import { strides } from "../../../engine/arm-poses";
import { gaitAt, runOver, stepsOver, type Way } from "../../../engine/gait";
import type { Armed } from "../../../engine/resting";
import { RIG_TALL } from "../../../engine/studio";
import type { Actor } from "../../ep3/cast/roof-actors";

const SIZE = 1 / RIG_TALL;
/** In rig units. */
const WALK = { step: 12, reach: 6.5, rises: 0.7, lifts: 2.4 } as const,
  RUN = { step: 27, reach: 7.5, rises: 4.6, lifts: 4 } as const;

interface Between {
  from: number;
  to: number;
}
/** Walking already as it begins; with `stops` it comes to a stand at `to`. */
export const walkOver = (it: Between & { stops?: boolean }): Way =>
  runOver({ ...it, size: SIZE, ...WALK });
/** From a stand to a stand, in small careful steps. */
export const stepOver = (it: Between): Way => stepsOver({ ...it, size: SIZE });
export const runAlong = (it: Between): Way =>
  runOver({ ...it, size: SIZE, ...RUN });

/** One at `x` on that way: its legs, how high it goes, and arms that swing. */
export function onWay(
  who: Armed,
  way: Way,
  x: number,
): Pick<Actor, "facing" | "legs" | "rise" | "arms"> {
  const facing = way.goes === 1 ? "right" : "left",
    { legs, rise, swing } = gaitAt(way, { x, y: 0, size: SIZE }, facing);
  return { facing, legs, rise, arms: strides(who, swing) };
}
