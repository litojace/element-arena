import type { TailoredCostume } from "../../types";
import { dress, sleeves } from "./dress";
import { hood } from "./hood";
import { lantern } from "./lantern";

/**
 * Duskveil "Chochin Obake": the friendly lantern ghost, its hood a paper
 * lantern lit from within, an ash haori with will-o'-the-wisps, and a red
 * lantern on its crook that winks.
 */
export const DUSKVEIL: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    ...hood(view),
    ...lantern(view),
    ...sleeves(view),
    body: { over: dress(view) },
  }),
};
