import { holding } from "../../holding";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { WHITE } from "./cloth";
import { gown } from "./gown";
import { headwear } from "./headwear";
import { sleeves } from "./sleeves";
import { writing } from "./writing";

/**
 * Mossloth "Ông Đồ": the scholar who writes New Year wishes by the roadside,
 * in long black gauze over white, a khăn đóng and round spectacles.
 */
export const MOSSLOTH: TailoredCostume = {
  ownCrest: true,
  dress: (view) => ({
    ...headwear(view),
    ...holding(sleeves(view), writing(view)),
    ...trousersOf(view.dir, WHITE),
    body: { over: (k) => gown(k, view.dir) },
  }),
};
