import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { cap } from "./cap";
import { NIGHT } from "./cloth";
import { jacket } from "./jacket";

/**
 * Voltkit "Bianpao": a child on New Year's Eve in a padded scarlet jacket with
 * coins and a brocade hem, a cap like a firecracker's end, its fuse alight, and
 * a string of firecrackers on a bamboo stick.
 */
export const VOLTKIT: TailoredCostume = {
  overTail: { hem: [160, 165], longer: 4 },
  dress: (view) => ({
    ...arms(view),
    ...trousersOf(view.dir, NIGHT),
    body: { over: (k) => jacket(k, view.dir) },
    head: { over: cap(view.dir) },
  }),
};
