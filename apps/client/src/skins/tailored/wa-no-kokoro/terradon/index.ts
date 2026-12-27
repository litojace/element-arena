import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { CREAM } from "./cloth";
import { backKnot, cuirass } from "./cuirass";
import { kabuto } from "./kabuto";

/**
 * Terradon "Yoroi Musha": a warrior in laced armor, his sprout growing out of
 * the top of his helmet, with a folded war fan.
 */
export const TERRADON: TailoredCostume = {
  ownCrest: true,
  headdress: true,
  dress: (view) => ({
    ...kabuto(view),
    ...arms(view),
    ...trousersOf(view.dir, CREAM),
    body: { over: cuirass(view.dir) },
    ...(view.dir === "up" && { wings: { over: () => backKnot(100, 120) } }),
  }),
};
