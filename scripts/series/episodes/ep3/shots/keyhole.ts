/** Shot 9: at the iron door, Voltkit leans to the keyhole, one eye shut. From
 *  the right: from the left the box on its head would hide the bell. */
import { both, SIDE } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { bows, leansBack } from "../../ep2/cast/leaning";
import { facing } from "../roof/views";
import type { RoofShot } from "./shot";

export const KEYHOLE: RoofShot = {
  shot: 9,
  lens: facing(8.42, 2.4, { y: -1.3, horizon: 540 }),
  staged: ({ bellOnWall }) => ({
    who: [
      {
        ...{ id: "voltkit", facing: "left", at: { x: 8.78, y: -1.35, up: 0 } },
        ...{ mood: "happy", mouth: "open", tail: TAILS.pleased },
        arms: both(SIDE.farReaches, SIDE.reaches),
        box: { onHead: true, tip: 4, ahead: 7, earBack: 0.3 },
        act(s) {
          leansBack(s, -9);
          bows(s, -2);
        },
      },
    ],
    things: [bellOnWall()],
  }),
};
