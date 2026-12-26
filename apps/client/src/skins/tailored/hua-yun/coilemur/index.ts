import type { TailoredCostume } from "../../types";
import { arms } from "./arms";
import { lionHood } from "./lion-hood";
import { trousers, tunic } from "./tunic";

/**
 * Coilemur "Xingshi": the lion dancer, in a gold tunic trimmed with wool and
 * fringed trousers, a lion's head for a cap and the silk ball on one palm.
 */
export const COILEMUR: TailoredCostume = {
  dress: (view) => ({
    ...arms(view),
    ...trousers(view.dir),
    body: { over: (k) => tunic(k, view.dir) },
    head: { over: lionHood(view.dir) },
  }),
};
