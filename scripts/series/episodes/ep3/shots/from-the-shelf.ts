/** Shot 15: from inside its room, over the shelf: what is of metal leaves it,
 *  and out in the rain three friends see it come. */
import { both, FRONT } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import type { Actor } from "../cast/roof-actors";
import { coilTail, type CoilTail } from "../props/coil-tail";
import { DOORWAY, fromInside } from "../roof/from-inside";
import { lowBy } from "../roof/views";
import type { RoofShot } from "./shot";

/** We look the other way here, out over the open side of the roof: the door's
 *  threshold is at `SILL`, as wide as from the front. */
const SILL = 0.8,
  X = 0.6,
  EYE = { x: X, y: 2.5, up: 1.28 } as const,
  UNIT = (DOORWAY.x1 - DOORWAY.x0) / 1.1;
const LENS = lowBy(EYE, 1080 / UNIT, SILL, DOORWAY.foot - EYE.up * UNIT);
/** Toward us and up, open: here they come. */
export const WAITS: CoilTail = {
  spine: [
    [0, 0, 8],
    [20, 8, 9],
    [44, 8, 9.6],
    [64, -6, 10],
    [70, -32, 10],
    [84, -50, 10],
    [102, -44, 9.8],
    [106, -22, 9.6],
  ],
  turns: 10,
};
const FRIENDS_Y = -1.7;
const worried = (id: Actor["id"], x: number, look: Partial<Actor>): Actor => ({
  ...{ id, facing: "down", at: { x: X + x, y: FRIENDS_Y, up: 0 } },
  ...{ mood: "worried", gaze: "left", arms: both(FRONT.belly) },
  ...look,
});

export const FROM_THE_SHELF: RoofShot = {
  shot: 15,
  lens: LENS,
  state: { openSide: true },
  staged: ({ metal }) => ({
    who: [
      worried("pyranda", 0.73, {
        ...{ tail: TAILS.low, turned: { ears: -0.1 }, layer: 2 },
      }),
      worried("voltkit", 0.13, {
        ...{ tail: TAILS.low, arms: both(FRONT.balances) },
        ...{ box: { onHead: true }, layer: 1 },
      }),
      worried("mossloth", 1.14, { leaves: true }),
      {
        ...{ id: "coilemur", facing: "up", without: ["tail"] },
        ...{ at: { x: X - 0.4, y: -0.15, up: 0 }, arms: both(FRONT.hangs) },
        before: [coilTail(WAITS)],
      },
    ],
    before: fromInside([
      {
        art: metal.spoon,
        x: 590,
        y: 868,
        size: 4.6,
        turn: -58,
        from: [230, 60],
      },
      {
        art: metal.umbrella,
        x: 770,
        y: 985,
        size: 5.2,
        turn: -66,
        from: [260, 60],
      },
      {
        art: metal.bucket,
        x: 640,
        y: 1170,
        size: 7,
        turn: -24,
        from: [330, 120],
      },
    ]),
  }),
};
