/** Voltkit at full speed, to the left, by where it is in its stride: a foot
 *  goes back along the ground, and forward through the air. */
import { arm, SIDE } from "../../../engine/arm-poses";
import type { ArmPose } from "../../../engine/arms";
import { ANKLE_FLAT, type LegPose } from "../../../engine/legs";
import { between } from "../../../engine/skeleton";
import { mix } from "../../../engine/time";

/** In rig units: how far a foot goes either way of its hip, how high it is at
 *  both ends, and how much higher on its way forward. */
const FOOT = { far: 11.4, high: -6.6, lifts: 3 } as const,
  SOLE = { behind: -0.95, ahead: 0.55 } as const;
const HIPS = { legL: { x: -6, y: -9 }, legR: { x: 5, y: -8.8 } } as const;
/** How high it goes with both feet off the ground, in champion's heights. */
const LEAP = 0.085;

/** `stride` is in turns: at 0 and 0.5 both feet are far out. */
export function gallop(stride: number): {
  legs: LegPose[];
  arms: ArmPose[];
  up: number;
} {
  const turn = stride * Math.PI * 2,
    leg = (which: "legL" | "legR"): LegPose => {
      const at = turn + (which === "legL" ? 0 : Math.PI),
        ahead = Math.cos(at),
        back = Math.sin(at),
        hip = HIPS[which];
      return {
        ...{ leg: which, hip, near: which === "legR", toes: -1 },
        foot: {
          x: hip.x - FOOT.far * ahead,
          y:
            back > 0
              ? mix(FOOT.high, ANKLE_FLAT, back)
              : FOOT.high + FOOT.lifts * back,
        },
        sole: mix(SOLE.behind, SOLE.ahead, (1 + ahead) / 2),
      };
    },
    k = (1 + Math.cos(turn)) / 2;
  return {
    legs: [leg("legL"), leg("legR")],
    // The near arm goes with the far leg.
    arms: [
      arm("armL", between(SIDE.farReaches, SIDE.farBehind, k)),
      arm("armR", between(SIDE.behind, SIDE.reaches, k)),
    ],
    up: LEAP * Math.cos(turn) ** 2,
  };
}
