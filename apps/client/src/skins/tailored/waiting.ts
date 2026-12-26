import { offerTailored } from "./preview";
import type { TailoredCostume } from "./types";
import { ARCGLAZE } from "./goldmend/coilemur/index";
import { HALO_HERALD } from "./goldmend/halcyra/index";
import { DAWNGLAZE } from "./goldmend/sunbara/index";
import { EMBERKILN } from "./goldmend/pyranda/index";
import { VOLT_EXECUTIONER } from "./void/coilemur/index";
import { NIGHTFEATHER } from "./void/halcyra/index";
import { ECLIPSE_TEMPLAR } from "./void/sunbara/index";
import { ASHEN_WARLORD } from "./void/pyranda/index";

/**
 * Drawn, and waiting for the owner's yes: in the game these skins look as they
 * did before. One moves to index.ts when it is approved. Nothing in the game
 * imports this file.
 */
export const WAITING: Readonly<Record<string, TailoredCostume>> = {
  "coilemur-cometcaller": VOLT_EXECUTIONER,
  "coilemur-goldmend": ARCGLAZE,
  "pyranda-harvest-moon": ASHEN_WARLORD,
  "pyranda-goldmend": EMBERKILN,
  "halcyra-starfletch": NIGHTFEATHER,
  "halcyra-goldmend": HALO_HERALD,
  "sunbara-daybreak": ECLIPSE_TEMPLAR,
  "sunbara-goldmend": DAWNGLAZE,
};

/** For a review and the tests: puts them on, as the game will. */
export const offerWaiting = () => {
  for (const [skin, costume] of Object.entries(WAITING))
    offerTailored(skin, costume);
};
