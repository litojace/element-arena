import type { TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { dress, SLEEVES } from "./coat";
import { headwear } from "./headwear";

/**
 * Mystowl "Seonbi": a scholar of Joseon in a long coat of pale jade, a wide
 * horsehair hat on its string of amber beads, a fan tucked in the cord.
 */
export const MYSTOWL: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    ...headwear(view.dir),
    wings: { over: wingCaps(view.dir, SLEEVES) },
    body: { over: dress(view) },
  }),
};
