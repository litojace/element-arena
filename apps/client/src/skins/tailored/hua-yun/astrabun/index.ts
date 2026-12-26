import type { TailoredCostume } from "../../types";
import { trousersOf } from "../../trousers";
import { armor } from "./armor";
import { arms } from "./arms";
import { WHITE } from "./cloth";
import { helmet } from "./helmet";

/**
 * Astrabun "Tu'er Ye": the painted clay rabbit of old Beijing's Mid-Autumn, a
 * child's toy in gold armor over a red robe, a red plume on its helmet and its
 * mortar of moon medicine on one paw.
 */
export const ASTRABUN: TailoredCostume = {
  dress: (view) => ({
    ...arms(view),
    ...trousersOf(view.dir, WHITE),
    body: { over: armor(view.dir) },
    head: { over: helmet(view.dir) },
  }),
};
