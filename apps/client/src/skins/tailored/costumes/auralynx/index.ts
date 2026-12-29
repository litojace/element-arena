import { holding } from "../../holding";
import { practiceBelt } from "../../props/practice-belt";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { BELT, BLUE, INK, THREAD, TROUSER } from "./cloth";
import { clothOverTail } from "../../tail-room";
import { headband } from "./headband";
import { jacket } from "./jacket";
import { sleeves } from "./sleeves";
import { staff } from "./staff";

/** The jacket's hem behind, laid over the tail. */
const HEM_BACK = [
  [103, 169.3],
  [94, 168],
  [86, 163.4],
  [80, 160.2],
] as const;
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
    ...(view.dir === "up" && {
      tail: clothOverTail({
        edge: HEM_BACK,
        cloth: BLUE,
        ink: INK,
        turned: { base: BLUE.base, light: THREAD },
      }),
    }),
    body: {
      over: (k) =>
        jacket(k, view.dir) +
        practiceBelt(k, view.dir, { cloth: BELT, ink: INK }),
    },
  }),
};
