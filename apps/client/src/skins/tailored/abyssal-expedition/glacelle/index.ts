import type { TailoredCostume } from "../../types";
import { bellCap } from "./bell-cap";
import { jellyDress } from "./jelly-dress";

/**
 * Glacelle "Bathyal Bell": dressed as the moon jelly it studies, a scalloped
 * bell over ribbon tentacles, and the jelly's own pink rings lit in its cap.
 */
export const GLACELLE: TailoredCostume = {
  dress: ({ dir }) => ({
    body: { over: (k) => jellyDress(k, dir) },
    flame: { keep: "", over: (k) => bellCap(k, dir) },
  }),
};
