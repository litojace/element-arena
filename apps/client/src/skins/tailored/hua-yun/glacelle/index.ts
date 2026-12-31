import type { TailoredCostume } from "../../types";
import { icicleCrown } from "./icicle-crown";
import { clothes, sleeves } from "./jacket";

/**
 * Glacelle "Bingdeng": an ice lantern of the northern winter, her skirt of
 * clear panes lit from within, a fur collar and a crown of icicles.
 */
export const GLACELLE: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    ...sleeves(view.dir),
    body: { over: clothes(view) },
    flame: { over: icicleCrown(view.dir) },
  }),
};
