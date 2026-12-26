import { holding } from "../../holding";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { WHITE } from "./cloth";
import { gown } from "./gown";
import { headwear } from "./headwear";
import { shell } from "./shell";
import { sleeves } from "./sleeves";
import { sword } from "./sword";

/**
 * Terradon "Kim Quy": the Golden Turtle of the Lake of the Returned Sword, in
 * a mandarin's gown with the lake at its hem, taking back Lê Lợi's sword.
 */
export const TERRADON: TailoredCostume = {
  ownCrest: true,
  dress: (view) => ({
    ...headwear(view),
    ...shell(view),
    ...trousersOf(view.dir, WHITE),
    ...holding(view, sleeves(view), sword(view)),
    body: { over: gown[view.dir] },
  }),
};
