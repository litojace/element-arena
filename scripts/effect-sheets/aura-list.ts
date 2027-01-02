/** Every aura a player can wear: the Shop's, those earned in raids, by
 *  level, in seasons, in Story mode, in the Spire and from achievements, and
 *  the Founder pack's (README.md, "Auras"). ONLY=<id,id> picks some. */
import { ACHIEVEMENT_LOOK_ITEMS } from "../../packages/shared/src/achievements/look-items";
import { cosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import { FOUNDER_PACK } from "../../packages/shared/src/founder-pack";
import { JOURNEY_ITEMS, STORY_ITEMS } from "../../packages/shared/src/journey";
import { RAID_REWARDS } from "../../packages/shared/src/raid";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { SPIRE_LOOK_ITEMS } from "../../packages/shared/src/spire-items";

const auraIds = (items: readonly { id: string; slot: string }[]) =>
  items.filter((i) => i.slot === "aura").map((i) => i.id);
export const SOLD = auraIds(LOOK_ITEMS);
export const EARNED = [
  ...auraIds(RAID_REWARDS),
  ...auraIds(JOURNEY_ITEMS),
  ...auraIds(STORY_ITEMS),
  ...auraIds(SPIRE_LOOK_ITEMS),
];

/** From achievements, whose card is theirs (not the Journey's or a raid's). */
const AWARDED = auraIds(ACHIEVEMENT_LOOK_ITEMS);

export interface WornAura {
  id: string;
  rarity: string;
  sold: boolean;
}
/** Those of `ids`; all of them when none are named. */
export const wornAuras = (ids: readonly string[]): WornAura[] =>
  [...SOLD, ...EARNED, ...AWARDED, FOUNDER_PACK.auraId]
    .filter((id) => !ids.length || ids.includes(id))
    .map((id) => ({ id, rarity: cosmeticTier(id), sold: SOLD.includes(id) }));
export const ONLY = (process.env.ONLY ?? "").split(",").filter(Boolean);
