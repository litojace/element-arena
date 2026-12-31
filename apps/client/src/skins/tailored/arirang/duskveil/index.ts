import type { TailoredCostume } from "../../types";
import { dress, sleeves } from "./dress";
import { headwear } from "./headwear";
import { lantern } from "./lantern";

/**
 * Duskveil "Dokkaebi": the playful goblin of the old tales in a torn vest and
 * a mended robe, a straw cap on its hood, its knotted club through a rope belt
 * and a goblin fire in its gourd lantern.
 */
export const DUSKVEIL: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    ...headwear(view),
    ...lantern(view),
    ...sleeves(view),
    body: dress(view),
  }),
};
