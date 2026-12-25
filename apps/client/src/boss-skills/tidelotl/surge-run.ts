// How the water thrown outward runs: read by the game (surge.ts) and by the
// script that paints it (scripts/boss-skills/paint/surge.ts).
import { mix } from "../kit/motion";

/** The share of its life each of its pictures shows. */
export const SURGE_MOMENTS = [0.07, 0.2, 0.36, 0.54, 0.74];
/** How far its foot is from the middle, at first and at last (px). */
export const SURGE_FOOT = [54, 166] as const;
/** Where its foot is at `u` of its life (px): fast at first, then slower. */
export const surgeFoot = (u: number) => mix(...SURGE_FOOT, 1 - (1 - u) ** 2);
