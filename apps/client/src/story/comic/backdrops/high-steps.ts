/**
 * The high steps of Candlewax Peaks (chapter 6; painted by
 * scenery/paint/high-steps.ts): the old festival ring under the Terrace
 * (panel 9), and the foot of the Terrace stair (panel 10). The last of the
 * Echo Captain is a prop, `high-steps-bubble`.
 */
import type { Backdrop } from "./backdrop";

const SKY = [{ picture: "high-steps-far" }] as const;

export const HIGH_STEPS_BACKDROPS = {
  "high-steps-ring": {
    layers: { far: SKY, mid: [{ picture: "high-steps-ring" }] },
    ground: "painted",
    light: "late",
  },
  "high-steps-stair": {
    layers: { far: SKY, mid: [{ picture: "high-steps-stair" }] },
    ground: "painted",
    light: "late",
  },
} satisfies Record<string, Backdrop>;
