import { ABYSSAL_EXPEDITION } from "./abyssal-expedition";
import { offerTailored } from "./preview";
import type { TailoredCostume } from "./types";

/**
 * Drawn, and waiting for the owner's yes: in the game these skins look as they
 * did before. One moves to index.ts when it is approved. Nothing in the game
 * imports this file.
 */
export const WAITING: Readonly<Record<string, TailoredCostume>> = {
  ...ABYSSAL_EXPEDITION,
};

/** For a review and the tests: puts them on, as the game will. */
export const offerWaiting = () => {
  for (const [skin, costume] of Object.entries(WAITING))
    offerTailored(skin, costume);
};
