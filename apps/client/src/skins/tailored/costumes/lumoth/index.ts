import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { WHITE } from "./cloth";
import { headwear } from "./headwear";
import { robe } from "./robe";
import { sleeves } from "./sleeves";

/**
 * Lumoth "Đèn Lồng Hội An": a lady of the Nguyễn court by lantern light, in a
 * gold áo nhật bình and a wide khăn vành. The wings come out behind it.
 */
export const LUMOTH: TailoredCostume = {
  ownCrest: true,
  dress: (view) => ({
    ...headwear(view),
    ...sleeves(view),
    ...trousersOf(view.dir, WHITE),
    body: { over: robe[view.dir] },
  }),
};
