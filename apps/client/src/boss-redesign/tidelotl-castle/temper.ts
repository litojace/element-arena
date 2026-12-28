// The crab king's anger. The faces and the ways under the water are the
// raid's (tidelotl/temper.ts); its own colors never change: its castle does.
import type { LotlTemper } from "../tidelotl/temper";
import { TEMPER } from "../tidelotl/temper";
import { actOf } from "./motion";

/** The chapter whose burning eyes stay through its attacks: no smug look then. */
const FURIOUS = 3;

export const CASTLE_TEMPER: LotlTemper = {
  ...TEMPER,
  settle(pose, cue) {
    TEMPER.settle(pose, cue);
    if (cue.phase >= FURIOUS && pose.expr === "smug") pose.expr = "furious";
    pose.beaten = cue.dead;
    pose.king = actOf(pose, cue);
  },
  tint: () => 0xffffff,
  skin: () => false,
};
