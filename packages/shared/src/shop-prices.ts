import type { RaidSlot } from "./raid.js";
import type { Rarity } from "./shop.js";

/**
 * What the Shop's pieces cost in coins: the one place the numbers are.
 *
 * There are two lists while version 1.x apps are in players' hands
 * (docs/coin-packs.md, "Old and new prices"). An app carries the list it
 * shows, so each player pays the list their app shows:
 * - SHOP_PRICES: version 2.0 and the website with it. Bought through
 *   arena_buy_item_at, which refuses a price that isn't this list's.
 * - SHOP_PRICES_1X: apps 1.0, 1.1 and 1.2. Bought through arena_buy_item;
 *   only the database and its tests read it here. It goes when that
 *   function is retired.
 * tests/integration/shop-price-lists.test.ts holds the database to both.
 */
export type LookSlot = Exclude<RaidSlot, "skin">;
export interface ShopPriceList {
  /** A champion skin, by rarity. */
  skin: Readonly<Record<Rarity, number>>;
  /** A piece every fighter can wear, by its tier: standard, premium, showcase. */
  look: Readonly<Record<LookSlot, readonly [number, number, number]>>;
}

/** Owner, 25 Dec 2026, for version 2.0. */
export const SHOP_PRICES: ShopPriceList = {
  // Mythicals open with Void Shards, never coins: 8,000 only ranks them.
  skin: {
    common: 500,
    rare: 1700,
    epic: 4000,
    legendary: 6000,
    mythical: 8000,
  },
  look: {
    aura: [1000, 1700, 2700],
    entrance: [1200, 1900, 3000],
    frame: [900, 1400, 2200],
    victory: [2100, 3400, 5400],
  },
};

export const SHOP_PRICES_1X: ShopPriceList = {
  skin: {
    common: 500,
    rare: 1500,
    epic: 3500,
    legendary: 5500,
    mythical: 8000,
  },
  look: {
    aura: [900, 1440, 2250],
    entrance: [1000, 1600, 2500],
    frame: [800, 1280, 2000],
    victory: [1800, 2880, 4500],
  },
};
