import { seatOf, trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { BROWN, FIGURE, INK, IVORY } from "./cloth";
import { instrument, instrumentBehind } from "./dan-bau";
import { gown } from "./gown";
import { clothOverTail } from "../../tail-room";
import { headwear } from "./headwear";
import { sleeves } from "./sleeves";

/** Its hem behind, laid over the tail. */
const HEM_BACK = [
  [104, 164.3],
  [95, 162.4],
  [85, 157],
  [75, 153.8],
] as const;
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
    ...(view.dir === "up" && {
      tail: clothOverTail({
        edge: HEM_BACK,
        cloth: BROWN,
        ink: INK,
        turned: { base: BROWN.base, light: FIGURE },
      }),
    }),
    body: {
      under: (k) => instrumentBehind(k, view.dir),
      over: (k) =>
        seatOf(k, view.dir, IVORY) +
        gown(k, view.dir) +
        instrument(k, view.dir),
    },
  }),
};
