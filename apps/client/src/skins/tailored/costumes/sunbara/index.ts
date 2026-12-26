import { holding } from "../../holding";
import type { TailoredCostume } from "../../types";
import { envelope, envelopeInProfile } from "./envelope";
import { headwear } from "./headwear";
import { robe, ROBE } from "./robe";
import { sleeves } from "./sleeves";

/**
 * Sunbara "Xuân Hoa Mai": a grandparent of the South on the first day of Tết,
 * in a red áo tấc with a branch of yellow apricot, giving out lucky money.
 */
export const SUNBARA: TailoredCostume = {
  dress: (view) => ({
    ...headwear(view),
    ...holding(sleeves(view), envelope(view)),
    body: {
      // The tufts of fur at its hips stay under the robe.
      keep: ROBE[view.dir === "left" ? "side" : "front"],
      over: (k) =>
        robe[view.dir](k) + (view.dir === "left" ? envelopeInProfile(k) : ""),
    },
  }),
};
