/** Shot 26b: the tail alone, the taut wire at its tip. Of its owner only half a
 *  face, at the right edge. */
import { both, SIDE } from "../../../engine/arm-poses";
import { FRAME } from "../../../engine/camera";
import { towelInMitts } from "../props/towel-in-mitts";
import { CALLS } from "../props/pulling-tail";
import { FACING_EYE } from "../roof-map";
import { facing } from "../roof/views";
import { COILEMUR } from "./flies-backward";
import { coilemurPulls } from "./hangs-on-tail";
import type { RoofShot } from "./shot";

const WIDE = 1.38,
  FEET = 1610;
export const WINDS_IN_SHOT: RoofShot = {
  shot: 26.5,
  lens: facing(COILEMUR.x - 0.67, WIDE, {
    ...{ y: COILEMUR.y, horizon: FEET - (FRAME.width * FACING_EYE.up) / WIDE },
  }),
  staged: ({ metal }) => ({
    who: [
      coilemurPulls(
        metal,
        {
          ...{ facing: "left", at: COILEMUR, mood: "surprised" },
          ...{ gaze: undefined, mouth: "agape" },
          arms: both(SIDE.farHolds, SIDE.holds),
          before: [towelInMitts()],
        },
        CALLS,
      ),
    ],
  }),
};
