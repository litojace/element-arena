/** Shot 3b: close before the stairs' open door, black inside. Voltkit looks in
 *  from the right; whoever comes up the steps rises over the sill. */
import { both, SIDE } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { facing } from "../roof/views";
import type { RoofShot } from "./shot";

/** On the steps behind the sill: the middle of the doorway. */
export const ON_THE_STEPS = { x: -5, y: -2.62 } as const;
/** Where shot 3 left it. */
const LOOKS_IN = { x: -4.12, y: -1.5, up: 0 } as const;

export const UP_THE_LAST_STEPS: RoofShot = {
  shot: 3.5,
  lens: facing(-4.72, 1.95, { y: -2.3, horizon: 620 }),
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
