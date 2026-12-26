import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { clothes } from "./clothes";
import { hairpin } from "./hairpin";
import { lanterns } from "./lanterns";

/**
 * Lumoth "Yuanxiao": the Lantern Festival, in a short jacket of plum blossoms
 * over a pleated horse-face skirt, a lit lantern on each antenna and a bowl of
 * tangyuan in one paw.
 */
export const LUMOTH: TailoredCostume = {
  dress: (view) => ({
    ...arms(view),
    body: { over: clothes(view.dir) },
    earFar: lanterns(view.dir),
    head: { over: hairpin(view.dir) },
  }),
};
