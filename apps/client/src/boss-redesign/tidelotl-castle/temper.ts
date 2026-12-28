// The crab king's anger. The faces and the ways under the water are the
// raid's (tidelotl/temper.ts); its own colors never change: its castle does.
import type { LotlTemper } from "../tidelotl/temper";
import { TEMPER } from "../tidelotl/temper";

export const CASTLE_TEMPER: LotlTemper = {
  ...TEMPER,
  settle(pose, cue) {
    TEMPER.settle(pose, cue);
    pose.beaten = cue.dead;
  },
  tint: () => 0xffffff,
  skin: () => false,
};
