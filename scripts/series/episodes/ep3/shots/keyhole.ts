/** Shot 9: at the iron door, Voltkit leans to the keyhole, one eye shut. From
 *  the right: from the left the box on its head would hide the bell. */
import { both, SIDE } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { bows, leansBack } from "../../ep2/cast/leaning";
import { facing } from "../roof/views";
import type { RoofShot } from "./shot";

export const KEYHOLE: RoofShot = {
  shot: 9,
  lens: facing(8.42, 2.4, { y: -1.3, horizon: 470 }),
  staged: ({ bellOnWall }) => ({
    who: [
      {
        ...{ id: "voltkit", facing: "left", at: { x: 8.78, y: -1.35, up: 0 } },
        ...{ mood: "happy", says: "wide", tail: TAILS.pleased },
        arms: both(SIDE.farReaches, SIDE.reaches),
        box: { onHead: true, tip: 2 },
        act(s) {
          leansBack(s, -5);
          bows(s, -2);
        },
      },
      // Beside it all the time, from shot 8 to shot 10: a sleeve and its tail.
      {
        ...{ id: "pyranda", facing: "down", tail: TAILS.pleased, layer: -1 },
        ...{ at: { x: 6.95, y: -1.3, up: 0 }, mood: "worried", mouth: "shut" },
      },
    ],
    things: [bellOnWall()],
  }),
};
