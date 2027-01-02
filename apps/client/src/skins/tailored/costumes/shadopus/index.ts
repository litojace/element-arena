import type { TailoredCostume } from "../../types";
import { armor, PANEL_OVER_TAIL, shoulderFlaps } from "./armor";
import { headwear } from "./headwear";

/**
 * Shadopus "Tướng Hát Bội": a general of the classical opera in a pheasant-
 * plumed helmet and cloth armor, four command flags on its back. Its arms stay
 * bare below the shoulder flaps, or no suckers would show.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: PANEL_OVER_TAIL,
  onShoulders: true,
  dress(view) {
    const { dir } = view,
      worn = headwear(view);
    return {
      ...worn,
      // From behind the flaps go with the armor, which lies over the arms.
      ...(dir === "up"
        ? {
            body: {
              ...worn.body,
              over: (k) => shoulderFlaps(dir)(k) + armor(view)(k),
            },
          }
        : {
            body: { ...worn.body, over: armor(view) },
            shoulder: { over: shoulderFlaps(dir) },
          }),
    };
  },
};
