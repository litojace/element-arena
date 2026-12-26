import { COILEMUR } from "./costumes/coilemur";
import { MOSSLOTH } from "./costumes/mossloth";
import { WOMBOLDER } from "./costumes/wombolder";
import { CRESCENT_VESSEL } from "./goldmend/duskveil";
import { LUMEN_RELIC } from "./goldmend/lumoth";
import { MENDED_MOUNTAIN } from "./goldmend/terradon";
import { PRISM_RELIQUARY } from "./goldmend/auralynx";
import { offerTailored } from "./preview";
import type { TailoredCostume } from "./types";
import { WA_NO_KOKORO } from "./wa-no-kokoro";
import { CRIMSON_SOVEREIGN } from "./void/duskveil";
import { FALLEN_LIGHTBRINGER } from "./void/lumoth";
import { OBSIDIAN_BULWARK } from "./void/terradon";
import { SPECTRAL_WARDEN } from "./void/auralynx";

/**
 * Drawn, and waiting for the owner's yes: in the game these skins look as they
 * did before. One moves to index.ts when it is approved. Nothing in the game
 * imports this file.
 */
export const WAITING: Readonly<Record<string, TailoredCostume>> = {
  "auralynx-celestial-sage": SPECTRAL_WARDEN,
  "auralynx-goldmend": PRISM_RELIQUARY,
  "lumoth-starweaver": FALLEN_LIGHTBRINGER,
  "lumoth-goldmend": LUMEN_RELIC,
  "terradon-world-shell": OBSIDIAN_BULWARK,
  "terradon-goldmend": MENDED_MOUNTAIN,
  "duskveil-eclipse": CRIMSON_SOVEREIGN,
  "duskveil-goldmend": CRESCENT_VESSEL,
  "coilemur-hon-viet": COILEMUR,
  "wombolder-hon-viet": WOMBOLDER,
  "mossloth-hon-viet": MOSSLOTH,
  ...WA_NO_KOKORO,
};

/** For a review and the tests: puts them on, as the game will. */
export const offerWaiting = () => {
  for (const [skin, costume] of Object.entries(WAITING))
    offerTailored(skin, costume);
};
