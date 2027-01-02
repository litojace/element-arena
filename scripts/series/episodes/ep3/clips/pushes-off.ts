/** Voltkit, stuck by its back, pushes off with both feet: it gains a little with
 *  each step, the tail bends after it, and lets it go no farther. */
import type { LegPose } from "../../../engine/legs";
import { ease } from "../../../engine/time";

/** How far it gets, in heights: a mitt's length; and how the tail goes along. */
export const GETS = { off: 0.16, bends: 0.07 } as const;
const FEET_A_SECOND = 3;
const TURN = Math.PI * 2;

export interface Push {
  from: number;
  until: number;
  /** When it is back on it. */
  back: number;
}
export function pushesOff({ from, until, back }: Push) {
  const pushing = (t: number) =>
    ease(t, from, from + 0.15) * (1 - ease(t, until - 0.04, until + 0.03));
  return {
    pushing,
    /** 0 on the tail, 1 as far off as it gets. */
    offAt: (t: number) =>
      (ease(t, from, from + 0.45) -
        0.12 * Math.max(0, Math.sin(TURN * 3.1 * (t - from))) * pushing(t)) *
      (1 - ease(t, until, back)),
    /** Its feet run on the air. */
    runs(legs: readonly LegPose[], t: number): LegPose[] {
      const k = pushing(t);
      return legs.map((leg, i) => {
        const at = TURN * (FEET_A_SECOND * (t - from) + i / 2);
        return {
          ...leg,
          foot: {
            x: leg.foot.x + k * 7.5 * Math.cos(at),
            y: leg.foot.y - k * (2 + 3.2 * Math.sin(at)),
          },
          sole: (leg.sole ?? 0) + k * 0.55 * Math.cos(at),
        };
      });
    },
  };
}
