/** Legs and arms of one on its way over the ice, or standing with a foot out:
 *  whichever way it faces. */
import type { Armed } from "../../../engine/resting";
import { both, SIDE, strides } from "../../../engine/arm-poses";
import { gaitAt, runOver } from "../../../engine/gait";
import { ANKLE_FLAT, HIPS, type LegPose } from "../../../engine/legs";
import { RIG_TALL } from "../../../engine/studio";

/** Both of its arms round the bag before its belly, the near mitt on it. */
export const HUGS_BAG = both(SIDE.farHolds, { upper: 18, fore: 86 });

/** The near mitt behind it, on the lid of a box at its back. */
export const BACK_ON_LID = { upper: -72, fore: -96 } as const;

const SIZE = 1 / RIG_TALL;
/** A step in rig units: careful, on ice. */
const STEP = { step: 12, reach: 6.5, rises: 0.7, lifts: 2.4 } as const;
/** `k` of the way through two steps. */
export function walks(
  who: Armed,
  k: number,
  facing: "left" | "right" = "right",
) {
  const goes = facing === "right" ? 1 : -1,
    way = runOver({ from: 0, to: goes * 3, size: SIZE, ...STEP }),
    x = goes * (1 + 2 * STEP.step * SIZE * k),
    { legs, rise, swing } = gaitAt(way, { x, y: 0, size: SIZE }, facing);
  return { legs, rise, arms: strides(who, swing) };
}
/** Facing right, at full stretch between two steps of a run: the near foot
 *  about to land ahead, the far one kicked up behind. Whoever runs is
 *  `RUNS_UP` over the ice just then. */
export const RUNS_UP = 0.075;
export const RUNS: { legs: LegPose[] } = {
  legs: [
    {
      ...{ leg: "legL", hip: { x: -2.4, y: HIPS.up } },
      foot: { x: -13, y: ANKLE_FLAT - 0.5 },
      ...{ knee: 1, toes: 1, sole: 0.95, near: false },
    },
    {
      ...{ leg: "legR", hip: { x: 3.4, y: HIPS.up } },
      foot: { x: 10, y: ANKLE_FLAT + 3.4 },
      ...{ knee: -1, toes: 1, sole: -0.35, near: true },
    },
  ],
};
/** Facing right, the near foot put out so far ahead, in rig units. */
export const toeOut = (ahead: number): LegPose[] =>
  (["far", "near"] as const).map((which) => ({
    leg: which === "near" ? "legR" : "legL",
    hip: { x: which === "far" ? -2.4 : 3.4, y: HIPS.up + 0.3 },
    foot: { x: which === "far" ? -3.4 : ahead, y: ANKLE_FLAT },
    ...{ knee: -1, toes: 1, near: which === "near" },
    sole: which === "near" ? -0.12 : 0,
  }));
