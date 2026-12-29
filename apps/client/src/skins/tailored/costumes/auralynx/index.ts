import { holding } from "../../holding";
import { practiceBelt } from "../../props/practice-belt";
import { seatOf, trousersOf } from "../../trousers";
import type { Pt } from "../../../../champion-redesign/kit";
import type { TailoredCostume } from "../../types";
import { BELT, INK, TROUSER } from "./cloth";
import { headband } from "./headband";
import { jacket } from "./jacket";
import { sleeves } from "./sleeves";
import { staff } from "./staff";

/** The back of its trousers' waist, dipped under the tail. */
const WAIST: readonly Pt[] = [
  [70, 158],
  [84, 162],
  [95, 168.4],
  [106, 170.4],
  [118, 169],
  [130, 160],
];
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
    body: {
      over: (k) =>
        (view.dir === "up" ? seatOf(k, "up", TROUSER, 164, WAIST) : "") +
        jacket(k, view.dir) +
        practiceBelt(k, view.dir, { cloth: BELT, ink: INK }),
    },
  }),
};
