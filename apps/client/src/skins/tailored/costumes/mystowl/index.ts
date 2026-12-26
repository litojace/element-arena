import type { TailoredCostume } from "../../types";
import { gown } from "./gown";
import { headwear } from "./headwear";
import { sashes } from "./sashes";
import { wingCaps } from "../../wing-caps";
import { SLEEVES } from "./wing-caps";

/**
 * Mystowl "Liền Chị Quan Họ": a singer of Bắc Ninh's love duets in three
 * buttoned gowns, her sashes knotted in front, a crow's-beak scarf under the
 * great palm hat.
 */
export const MYSTOWL: TailoredCostume = {
  dress(view) {
    const { dir } = view;
    return {
      ...headwear(view),
      wings: { over: wingCaps(dir, SLEEVES) },
      body: { over: (k) => gown[dir](k) + sashes(dir)(k) },
    };
  },
};
