import { seatOf, trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { IVORY } from "./cloth";
import { instrument, instrumentBehind } from "./dan-bau";
import { gown } from "./gown";
import { headwear } from "./headwear";
import { sleeves } from "./sleeves";

/**
 * Coilemur "Nghệ Nhân Đàn Bầu": a master of the one-string zither in a short
 * gown of brown silk, a wine-red sash and a wound turban, his instrument on a
 * strap before him.
 */
export const COILEMUR: TailoredCostume = {
  overTail: { hem: [159, 164.3] },
  dress: (view) => ({
    ...headwear(view),
    ...sleeves(view),
    ...trousersOf(view.dir, IVORY),
    body: {
      under: (k) => instrumentBehind(k, view.dir),
      over: (k) =>
        seatOf(k, view.dir, IVORY) +
        gown(k, view.dir) +
        instrument(k, view.dir),
    },
  }),
};
