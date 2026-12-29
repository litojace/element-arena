import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { SLATE } from "./cloth";
import { dress } from "./haori";
import { headband } from "./headband";

/**
 * Voltkit "Raiju": the thunder beast of the tales, in a storm-indigo haori with
 * a lightning fret, a cloud on its headband and a toy drum in one paw.
 */
export const VOLTKIT: TailoredCostume = {
  overTail: { hem: [157.6, 163.2], longer: 3 },
  ownRight: true,
  dress: (view) => ({
    ...arms(view),
    ...trousersOf(view.dir, SLATE),
    body: { over: dress(view) },
    head: { over: headband(view.dir) },
  }),
};
