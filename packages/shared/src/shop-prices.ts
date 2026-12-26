import type { RaidSlot } from "./raid.js";
import type { Rarity } from "./shop.js";

/**
 * What the Shop's pieces cost in coins: the one place the numbers are.
 *
 * There are two lists (docs/coin-packs.md, "Old and new prices"):
 * - SHOP_PRICES_1X: what apps 1.0, 1.1 and 1.2 carry and always pay, and what
 *   version 2.0 shows and pays until the new prices start.
 * - SHOP_PRICES: version 2.0 and the website with it, from that moment on.
 * Version 2.0 carries both and reads the one of the moment (shopPricesAt).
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

/**
 * The list version 2.0 shows and pays at `now` (ms, the server's clock).
 * `from`: when the new prices start, as the server's setting says it
 * (Economy.newPricesFrom). None, or one that can't be read: the old prices.
 */
export function shopPricesAt(
  from: string | null | undefined,
  now: number,
): ShopPriceList {
  return from && now >= Date.parse(from) ? SHOP_PRICES : SHOP_PRICES_1X;
}
