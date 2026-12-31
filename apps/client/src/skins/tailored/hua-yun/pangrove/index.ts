import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { INDIGO } from "./cloth";
import { hat } from "./hat";
import { jacket } from "./jacket";

/**
 * Pangrove "Caicha": out on the tea hills before the rains, in an amber jacket
 * and a green apron, a wide bamboo hat for the sun and a basket of new shoots.
 */
export const PANGROVE: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    ...arms(view),
    ...trousersOf(view.dir, INDIGO, true),
    body: { over: jacket(view) },
    // The crest's layer lies over the ears: a wide hat sits on them.
    flame: { over: hat(view.dir) },
  }),
};
