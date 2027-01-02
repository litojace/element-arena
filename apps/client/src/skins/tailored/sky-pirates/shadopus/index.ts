import { holding } from "../../holding";
import type { TailoredCostume } from "../../types";
import { heldChest } from "./chest";
import { frockArms, frockRobe } from "./frock";
import { krakenHat } from "./hat";

/**
 * Shadopus "Kraken Captain": the ship's treasure keeper, eight arms to count
 * it with, and a small kraken that lives on its hat.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: [157, 163] },
  dress: (view) => {
    const { dir } = view;
    return {
      ...holding(frockArms(dir), heldChest(view)),
      body: { over: (k) => frockRobe(k, dir) },
      flame: { keep: "", over: (k) => krakenHat(k, dir) },
    };
  },
};
