import { holding } from "../../holding";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { belt } from "./belt";
import { TROUSER } from "./cloth";
import { headband } from "./headband";
import { jacket } from "./jacket";
import { sleeves } from "./sleeves";
import { staff } from "./staff";

/**
 * Auralynx "Vovinam": a student of the national martial art in blue practice
 * clothes, a yellow belt and a red band round the brow, with a long staff.
 */
export const AURALYNX: TailoredCostume = {
  ownCrest: true,
  bareWrists: true,
  dress: (view) => ({
    ...headband(view),
    ...holding(sleeves(view), staff(view)),
    ...trousersOf(view.dir, TROUSER),
    body: { over: (k) => jacket(k, view.dir) + belt(k, view.dir) },
  }),
};
