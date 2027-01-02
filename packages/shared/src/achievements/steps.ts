import type { CosmeticTier } from "../cosmetic-tier.js";
import type { AchievementStep, TodaysGrant } from "./types.js";

/** New coins for a step, by how hard it is. */
export const NEW_COINS: Readonly<Record<CosmeticTier, number>> = {
  common: 50,
  rare: 150,
  epic: 300,
  legendary: 600,
  mythic: 1500,
};

export const step = (
  at: number,
  tier: CosmeticTier,
  today?: TodaysGrant,
): AchievementStep => ({
  at,
  tier,
  coins: today?.coins ? 0 : NEW_COINS[tier],
  ...(today ? { today } : {}),
});
/** A title granted today, and the coins that come with it, if any. */
export const title = (
  by: TodaysGrant["by"],
  name: string,
  coins?: number,
): TodaysGrant => ({ by, titles: [name], ...(coins ? { coins } : {}) });

/**
 * Coins of the medals added for a fuller list (owner, 2 Jan 2027): small, so
 * the whole catalogue stays at or under 35,000 and the Shop keeps its prices.
 * What these medals give is mostly the title.
 */
export const SMALL_COINS: Readonly<Record<CosmeticTier, number>> = {
  common: 20,
  rare: 40,
  epic: 80,
  legendary: 150,
  mythic: 300,
};
/** A step that pays the small sum, and its new titles, if any. */
export const small = (
  at: number,
  tier: CosmeticTier,
  ...titles: string[]
): AchievementStep => ({
  at,
  tier,
  coins: SMALL_COINS[tier],
  ...(titles.length ? { gift: { titles } } : {}),
});
