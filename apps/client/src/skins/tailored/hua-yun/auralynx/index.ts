import { seatOf, trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { SILK } from "./cloth";
import { headband } from "./headband";
import { jacket } from "./jacket";

/**
 * Auralynx "Taiji": morning practice in the park, in a loose suit of white
 * silk with black cuffs, jade at the brow and a red fan open in one paw.
 */
export const AURALYNX: TailoredCostume = {
  overTail: { hem: [159, 164], longer: 4 },
  bareWrists: true,
  dress: (view) => ({
    ...arms(view),
    ...trousersOf(view.dir, SILK),
    body: { over: (k) => seatOf(k, view.dir, SILK) + jacket(k, view.dir) },
    head: { over: headband(view.dir) },
  }),
};
