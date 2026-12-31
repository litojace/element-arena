import { group } from "../../../../champion-redesign/kit";
import type { TailoredCostume } from "../../types";
import { ghostFloat } from "./ghost-float";
import { cavalierHat } from "./hat";
import { sailCloak, sailSleeves } from "./sail-cloak";

/**
 * Duskveil "Ghost Ship Wisp": what is left of a ship that flew into a cloud
 * and never came down, in a cloak cut from its sail, its stern lamp still lit.
 */
export const DUSKVEIL: TailoredCostume = {
  heldOff: true,
  dress: (view) => ({
    ...sailSleeves(view),
    body: { over: (k) => sailCloak(k, view.dir) },
    tail: {
      over: (k) => group(ghostFloat(k), "translate(179 98) scale(1.16)"),
    },
    flame: { keep: "", over: (k) => cavalierHat(k, view.dir) },
  }),
};
