import { holding } from "../../holding";
import { seatOf, trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { DARK } from "./cloth";
import { harvest } from "./harvest";
import { headwear } from "./headwear";
import { shirt } from "./shirt";
import { sleeves } from "./sleeves";
import { waistcloth } from "./waistcloth";

/**
 * Wombolder "Mùa Lúa Chín": a rice farmer on the first day of the harvest, in
 * brown homespun, sleeves and trousers rolled up, with a sickle and a sheaf.
 */
export const WOMBOLDER: TailoredCostume = {
  ownCrest: true,
  dress: (view) => ({
    ...headwear(view),
    ...holding(sleeves(view), harvest(view)),
    ...trousersOf(view.dir, DARK, true),
    body: {
      over: (k) =>
        seatOf(k, view.dir, DARK, 162) +
        shirt(k, view.dir) +
        waistcloth(k, view.dir),
    },
  }),
};
