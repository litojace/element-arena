import type { TailoredCostume } from "../../types";
import { teaDress } from "./haori";
import { arms } from "./tea";

/**
 * Mossloth "Matcha Sensei": a tea master in a moss-green haori over a hakama
 * of hemp leaves, a bowl of green froth in one paw and the whisk in the other.
 */
export const MOSSLOTH: TailoredCostume = {
  ownCrest: true,
  ownRight: true,
  dress: (view) => ({
    ...arms(view),
    body: { over: teaDress(view) },
  }),
};
