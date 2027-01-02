/** Shot 8b: from the one door to the other. The two go along the roof, and the
 *  last door of the building comes into the picture before them. */
import { both, SIDE } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { mix } from "../../../engine/time";
import { bows } from "../../ep2/cast/leaning";
import { facing } from "../roof/views";
import type { RoofShot } from "./shot";

/** Before the tank and its pipe. */
const Y = -0.15;
/** Where the two are from and to, in the shot's time; the camera is ahead of
 *  them by then, at the door. */
export const GOES = { voltkit: [4.45, 5.8], pyranda: [3.49, 4.8] } as const;
const CAMERA = { at: [4.4, 6.5], wide: 4.9, horizon: 640 } as const;
export const goesAlong = (k: number) =>
  facing(mix(...CAMERA.at, k), CAMERA.wide, {
    ...{ y: Y, horizon: CAMERA.horizon },
  });

export const OVER_TO_THE_DOOR: RoofShot = {
  shot: 8.5,
  lens: goesAlong(1),
  staged: ({ bellOnWall }) => ({
    who: [
      {
        ...{ id: "voltkit", facing: "right", tail: TAILS.pleased },
        ...{ at: { x: GOES.voltkit[1], y: Y, up: 0 } },
        ...{ mood: "happy", mouth: "open", box: { onHead: true } },
        arms: both(SIDE.farHangs, SIDE.hangs),
      },
      {
        ...{ id: "pyranda", facing: "right", tail: TAILS.low },
        ...{ at: { x: GOES.pyranda[1], y: Y + 0.1, up: 0 } },
        ...{ mood: "worried", mouth: "small" },
        act: (s) => bows(s, 6),
      },
    ],
    things: [bellOnWall()],
  }),
};
