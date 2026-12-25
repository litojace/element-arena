import type { TailoredCostume } from "../../types";
import { armor, shoulderFlaps } from "./armor";
import { headwear } from "./headwear";

/**
 * Shadopus "Tướng Hát Bội": a general of the classical opera in a pheasant-
 * plumed helmet and cloth armor, four command flags on its back. Its arms stay
 * bare below the shoulder flaps, or no suckers would show.
 */
export const SHADOPUS: TailoredCostume = {
  dress(view) {
    const { dir } = view,
      worn = headwear(view);
    return {
      ...worn,
      body: { ...worn.body, over: armor(view) },
      shoulder: { over: shoulderFlaps(dir) },
    };
  },
};
