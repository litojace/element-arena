import { ALMA_MEXICANA } from "./alma-mexicana";
import { COILEMUR } from "./costumes/coilemur";
import { MOSSLOTH } from "./costumes/mossloth";
import { WOMBOLDER } from "./costumes/wombolder";
import { offerTailored } from "./preview";
import type { TailoredCostume } from "./types";
import { WA_NO_KOKORO } from "./wa-no-kokoro";

/**
 * Drawn, and waiting for the owner's yes: in the game these skins look as they
 * did before. One moves to index.ts when it is approved. Nothing in the game
 * imports this file.
 */
export const WAITING: Readonly<Record<string, TailoredCostume>> = {
  "coilemur-hon-viet": COILEMUR,
  "wombolder-hon-viet": WOMBOLDER,
  "mossloth-hon-viet": MOSSLOTH,
  ...WA_NO_KOKORO,
  ...ALMA_MEXICANA,
};

/** For a review and the tests: puts them on, as the game will. */
export const offerWaiting = () => {
  for (const [skin, costume] of Object.entries(WAITING))
    offerTailored(skin, costume);
};
