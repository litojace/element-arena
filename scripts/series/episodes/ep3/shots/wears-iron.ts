/** Shot 18a: very near, Voltkit's forehead and the box on it. */
import { both, FRONT } from "../../../engine/arm-poses";
import { FRAME } from "../../../engine/camera";
import { creepingGoggles } from "../props/slipped-goggles";
import { FACING_EYE } from "../roof-map";
import { facing } from "../roof/views";
import { BEFORE_COILEMUR } from "./before-coilemur";
import type { RoofShot } from "./shot";

const Y = -1.35,
  WIDE = 1.05,
  /** Its eyes are so high, and so far down the picture. */
  EYES = { up: 0.6, y: 1130 } as const;
export const WEARS_IRON: RoofShot = {
  shot: 17.5,
  lens: facing(BEFORE_COILEMUR.voltkit + 0.02, WIDE, {
    ...{
      y: Y,
      horizon: EYES.y - (FRAME.width * (FACING_EYE.up - EYES.up)) / WIDE,
    },
  }),
  state: { houseDoor: 1 },
  staged: ({ bellOnWall }) => ({
    // (Until it comes off the wall, in 18.)
    things: [bellOnWall()],
    who: [
      {
        ...{ id: "voltkit", facing: "down", box: { onHead: true } },
        ...{ at: { x: BEFORE_COILEMUR.voltkit, y: Y, up: 0 } },
        ...{ mood: "worried", mouth: "small", arms: both(FRONT.balances) },
        ...{ without: ["flame"], before: [creepingGoggles(0)] },
      },
    ],
  }),
};
