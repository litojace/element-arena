import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { TROUSER } from "./cloth";
import { dress, SASHES_FALL } from "./dress";
import { browShade, sangmoHat } from "./sangmo-hat";

/**
 * Voltkit "Sangmo": a dancer of the farmers' band in white under a dark vest
 * and three crossed sashes, whirling the paper ribbon on its hat.
 */
export const VOLTKIT: TailoredCostume = {
  overTail: SASHES_FALL,
  ownRight: true,
  dress: (view) => ({
    ...arms(view),
    ...trousersOf(view.dir, TROUSER),
    body: { over: dress(view) },
    head: {
      over: (k) =>
        (view.dir === "up" ? "" : browShade(view.dir)) + sangmoHat(view.dir)(k),
    },
  }),
};
