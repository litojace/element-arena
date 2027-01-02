import { ACHIEVEMENT_ITEMS } from "./achievements/items.js";
import { SPIRE_ITEMS } from "./spire-items.js";
import {
  COLLECTION_FRAMES,
  CUP_FRAME,
  FINALE_AURA,
  FINALE_ENTRANCE,
  FOUNDER_ITEMS,
  JOURNEY_ITEM_BY_ID,
  PARTY_ITEMS,
  STORY_ENTRANCE,
  STORY_FRAMES,
  itemLevel,
} from "./journey.js";
import { RAID_REWARDS } from "./raid.js";
import { CHAMPION_SKIN_BY_ID, LOOK_ITEM_BY_ID, type Rarity } from "./shop.js";
import { stickerPack } from "./stickers.js";

/**
 * How grand a cosmetic's effects are. Higher tiers add more on top of the
 * item's own look (a glow, a shimmer, light beams, a prismatic edge), the
 * way rarity reads at a glance in games like League of Legends or Fortnite.
 *
 *  - Shop pieces and champion skins follow their rarity (Mythical = mythic),
 *    which follows price.
 *  - Boss rewards follow how hard they are: first clear Rare, 3 or 5 clears
 *    Epic, 10 clears, a no-downs clear or the boss feat Legendary. A boss
 *    frame climbs with its stars: Legendary at 3 stars, Mythic at 5.
 *  - Journey rewards follow the level they unlock at (Lv 55–100 are Mythic);
 *    season pieces are Epic. The Weekend Cup's frame is Legendary.
 */
export type CosmeticTier = "common" | "rare" | "epic" | "legendary" | "mythic";
export const COSMETIC_TIERS: CosmeticTier[] = [
  "common",
  "rare",
  "epic",
  "legendary",
  "mythic",
];
export const TIER_NAMES: Record<CosmeticTier, string> = {
  common: "Common",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
  mythic: "Mythical",
};
/**
 * Rarity colours (grey, blue, purple, gold, pink), as games use them.
 * Mythical is the client's --r-mythic (ui/tokens.css): one colour for it
 * everywhere. It was crimson here, too close to the red of a sale tag.
 */
export const TIER_COLORS: Record<CosmeticTier, string> = {
  common: "#a7b3c6",
  rare: "#4fa8ff",
  epic: "#b56bff",
  legendary: "#ffbf3c",
  mythic: "#ff9be0",
};
export const tierRank = (t: CosmeticTier) => COSMETIC_TIERS.indexOf(t);

const SHOP_TIER: Record<Rarity, CosmeticTier> = {
  common: "common",
  rare: "rare",
  epic: "epic",
  legendary: "legendary",
  mythical: "mythic",
};

/** An item's tier; "common" for no item, or one this version doesn't know. */
export const cosmeticTier = (
  id: string | null | undefined,
  stars = 0,
): CosmeticTier => (id && knownTier(id, stars)) || "common";

/**
 * The same, but undefined for an id no rule covers, so a new kind of item
 * can't pass for a Common one unseen (tests/unit/cosmetic-tier.test.ts asks
 * for every item there is). Champion skins did, until 25 Dec.
 */
export function knownTier(id: string, stars = 0): CosmeticTier | undefined {
  const shop = CHAMPION_SKIN_BY_ID[id] ?? LOOK_ITEM_BY_ID[id];
  if (shop) return SHOP_TIER[shop.rarity];
  const reward = RAID_REWARDS.find((r) => r.id === id);
  if (reward) {
    const rule = reward.rule;
    if (reward.slot === "frame")
      return stars >= 5 ? "mythic" : stars >= 3 ? "legendary" : "epic";
    switch (rule.kind) {
      case "clears":
        return rule.n >= 10 ? "legendary" : rule.n >= 3 ? "epic" : "rare";
      case "flawless":
      case "feat":
      case "solo":
      case "speed":
        return "legendary";
      case "gilded":
        return "mythic";
      default:
        return "epic";
    }
  }
  // The Weekend Cup's frame: one winner a weekend, never sold.
  if (id === CUP_FRAME.id) return "legendary";
  // The Founder pack's frame and aura: the pack's exclusives, Legendary as
  // its shop rows are (migration 20261215120000); bought, so never Mythical.
  if (FOUNDER_ITEMS.some((i) => i.id === id)) return "legendary";
  // Story mode's prizes (journey.ts, STORY_ITEMS): a chapter's frame for
  // half its stars, chapter 1's entrance for every star, the finale's two for the
  // whole story.
  if (Object.values(STORY_FRAMES).some((f) => f.id === id)) return "epic";
  // A chapter's comic stickers come in its first chest.
  if (stickerPack(id)) return "rare";
  if (id === STORY_ENTRANCE.id) return "legendary";
  // Won with friends (journey.ts, PARTY_ITEMS).
  if (PARTY_ITEMS.some((i) => i.id === id)) return "epic";
  // The Spire's prizes, as their own table says.
  const climbed = SPIRE_ITEMS.find((i) => i.id === id);
  if (climbed) return SHOP_TIER[climbed.rarity];
  // And the achievements'.
  const earned = ACHIEVEMENT_ITEMS.find((i) => i.id === id);
  if (earned) return earned.tier;
  if (id === FINALE_AURA.id || id === FINALE_ENTRANCE.id) return "mythic";
  // Collection frames take their set's rarity: Void Knights are Mythical.
  const setFrame = COLLECTION_FRAMES.find((f) => f.id === id);
  if (setFrame) return setFrame.collection === "void" ? "mythic" : "epic";
  const journey = JOURNEY_ITEM_BY_ID[id];
  if (journey) {
    const level = itemLevel(id);
    if (level === undefined) return "epic"; // seasonal journey piece
    // Lv 55–100 are the endgame rewards: the top tier.
    return level >= 55
      ? "mythic"
      : level >= 40
        ? "legendary"
        : level >= 25
          ? "epic"
          : "rare";
  }
  return undefined;
}
