import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { headwear } from "./crown";
import { dress } from "./dress";

/**
 * Astrabun "Buchaechum": a dancer of the fan dance in a jade court jacket and
 * a full red skirt, a small flower crown, and a great fan of pink peonies.
 */
export const ASTRABUN: TailoredCostume = {
  ownCrest: true,
  heldOff: true,
  ownRight: true,
  dress: (view) => ({
    ...arms(view),
    body: { over: dress(view) },
    head: { over: headwear(view.dir) },
  }),
};
