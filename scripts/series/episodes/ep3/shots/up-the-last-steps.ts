/** Shot 3b: close before the stairs' open door, black inside. Voltkit looks in
 *  from the right; whoever comes up the steps rises over the sill. */
import { both, SIDE } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { goesOver } from "../roof/views";
import { WITH_IT } from "./forty-floors";
import type { RoofShot } from "./shot";

/** The black that is seen in the doorway: inside the frame on the left, and up to
 *  the open leaf on the right. Pyranda comes up in the middle of it (the owner,
 *  2 Jan: it came up a little beside it). */
export const BLACK = { x0: -5.4, x1: -4.69 } as const,
  MIDDLE_OF_THE_BLACK = (BLACK.x0 + BLACK.x1) / 2;
/** On the steps behind the sill. */
export const ON_THE_STEPS = { x: MIDDLE_OF_THE_BLACK, y: -2.62 } as const;
/** The door's line, where its sill begins. */
export const THE_DOOR = -2.3;
/** Where shot 3 left it. */
const LOOKS_IN = { x: -4.12, y: -1.5, up: 0 } as const;

const THE_DOORWAY = { at: -4.72, wide: 1.95, y: THE_DOOR, horizon: 620 };
/** From where shot 3 stands to the doorway, `k` of the way. */
export const overToTheStairs = (k: number) => goesOver(WITH_IT, THE_DOORWAY, k);

export const UP_THE_LAST_STEPS: RoofShot = {
  shot: 3.5,
  lens: overToTheStairs(1),
  state: { stairsDoor: 1 },
  staged: () => ({
    who: [
      {
        ...{ id: "pyranda", facing: "down", mood: "hurt" },
        at: { ...ON_THE_STEPS, up: -0.45 },
      },
      {
        ...{ id: "voltkit", facing: "left", at: LOOKS_IN },
        ...{ mood: "normal", mouth: "open", tail: TAILS.pleased },
        ...{ arms: both(SIDE.farHangs, SIDE.hangs), box: { onHead: true } },
      },
    ],
  }),
};
