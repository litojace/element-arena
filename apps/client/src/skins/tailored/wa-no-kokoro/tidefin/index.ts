import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { hood } from "./carp-hood";
import { SKY } from "./cloth";
import { BOW_FALLS, clothes } from "./jacket";

/**
 * Tidefin "Koinobori": a carp streamer for a hood, a sky-blue summer jacket
 * under an apron of the same red scales, and a pinwheel in one paw.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: BOW_FALLS,
  ownRight: true,
  dress: (view) => ({
    ...arms(view),
    ...trousersOf(view.dir, SKY, true),
    body: { over: clothes(view) },
    head: { over: hood(view.dir) },
  }),
};
