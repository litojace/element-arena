import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { WHITE } from "./cloth";
import { robe } from "./robe";
import { scholarCap } from "./scholar-cap";

/**
 * Mossloth "Penjing": a scholar with all the time in the world, in a moss-green
 * robe bound in dark silk and a tall soft cap, with the little pine he has been
 * training for a hundred years.
 */
export const MOSSLOTH: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    ...arms(view),
    ...trousersOf(view.dir, WHITE),
    body: { over: (k) => robe(k, view) },
    head: { over: scholarCap(view.dir) },
  }),
};
