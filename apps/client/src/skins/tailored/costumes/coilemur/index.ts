import { seatOf, trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import type { Pt } from "../../../../champion-redesign/kit";
import { IVORY } from "./cloth";
import { instrument, instrumentBehind } from "./dan-bau";
import { gown } from "./gown";
import { headwear } from "./headwear";
import { sleeves } from "./sleeves";

/** The back of his trousers' waist, dipped under the tail. */
const WAIST: readonly Pt[] = [
  [70, 147],
  [80, 152],
  [92, 159],
  [103, 161.6],
  [116, 160],
  [130, 149],
];
/**
 * Coilemur "Nghệ Nhân Đàn Bầu": a master of the one-string zither in a short
 * gown of brown silk, a wine-red sash and a wound turban, his instrument on a
 * strap before him.
 */
export const COILEMUR: TailoredCostume = {
  dress: (view) => ({
    ...headwear(view),
    ...sleeves(view),
    ...trousersOf(view.dir, IVORY),
    body: {
      under: (k) => instrumentBehind(k, view.dir),
      over: (k) =>
        (view.dir === "up"
          ? seatOf(k, "up", IVORY, 164, WAIST)
          : seatOf(k, view.dir, IVORY)) +
        gown(k, view.dir) +
        instrument(k, view.dir),
    },
  }),
};
