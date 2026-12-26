import type { TailoredCostume } from "../../types";
import { cradle } from "./boat";
import { lanternCrook } from "./lantern";
import { headgear } from "./hood";
import { collar, mantle, robe, sleeves } from "./robe";

/**
 * Duskveil "Crescent Vessel": the ferryman of the moon. The crescent is a
 * boat, worn on the brow with the evening star for a sail; the month hangs
 * round its shoulders phase by phase, and a small moon burns in its ferry lantern.
 *
 * - Stage I: the hood and the boat, the night robe, one month, the lantern.
 * - Stage II: its halo, a second month, a cradle of the same boat behind it.
 * - Stage III: the great boat, a star lamp hung from each end.
 */
export const CRESCENT_VESSEL: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    return {
      ...sleeves(view),
      ...headgear(view),
      body: { over: robe(view) },
      tail: lanternCrook(view),
      wings: cradle(view),
      // Over the sleeves, which lie on its body.
      scarf: {
        keep: "",
        over: (k) => mantle(k, view) + collar(view)(k),
      },
    };
  },
};
