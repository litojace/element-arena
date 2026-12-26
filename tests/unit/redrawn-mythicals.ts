import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  tailoredFor,
  tailoredSkins,
} from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";

/**
 * The Mythicals drawn anew for 2.0 as a whole costume (skins/tailored/): none
 * of the pieces from before is left on them, so the tests of those pieces pass
 * them by and redrawn-mythicals.test.ts holds them to the same rules.
 */
export const isRedrawn = (skin: string) => WHOLE.has(skin);

const MYTHICALS = CHAMPION_SKINS.filter(
  ({ id }) => SKIN_ART[id]?.mythic || SKIN_ART[id]?.goldmend,
);
/** Whether a skin is one: a waiting costume may be of any rarity. */
export const isMythical = (skin: string) =>
  MYTHICALS.some(({ id }) => id === skin);
/** Read once, on the cast the game draws: a file that draws version 1's
 * (classic-cast.ts) finds no costume afterwards. */
export const REDRAWN = MYTHICALS.filter(({ id }) => tailoredFor(id)?.whole);
const WHOLE = new Set(REDRAWN.map(({ id }) => id));
const TAILORED = new Set(tailoredSkins());
/** Whether a skin of any rarity wears a tailored costume, which draws all it
 * carries itself: none of the props of the drawing before it is left. */
export const isTailored = (skin: string) => TAILORED.has(skin);
/** Whether a Terradon skin takes the stones off its shoulders: a whole
 * costume has shoulders of its own, and a round fleece lies over them. */
export const coversStones = (skin: string) =>
  isRedrawn(skin) || skin === "terradon-snowball";
