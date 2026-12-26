import type { TailoredCostume } from "../../types";
import { arms, farArm, lamp } from "./arms";
import { gown } from "./gown";
import { hood } from "./hood";

/**
 * Duskveil "Piying": the master of a shadow play in a plain indigo gown and
 * hood, a painted leather puppet up on its rods and the play's oil lamp.
 */
export const DUSKVEIL: TailoredCostume = {
  ownRight: true,
  heldOff: true,
  dress: (view) => ({
    ...hood(view),
    ...lamp(view),
    ...arms(view),
    body: {
      over: gown(view),
      ...(view.dir === "left" && { under: farArm }),
    },
  }),
};
