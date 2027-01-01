import { z } from "zod";

/**
 * Coin packs: coins for real money through the App Store and Google Play, as
 * often as a player likes (owner, 25 Dec 2026; docs/coin-packs.md). They are
 * consumables: each purchase is credited once and then finished, and nothing
 * is left to restore.
 *
 * The prices are never written here: the client shows the store's own
 * localized price string. The database pays what its arena_iap_coin_packs
 * says (migration 20270101120000), the same numbers
 * (tests/integration/coin-packs.test.ts). Once a pack has been sold, a new
 * amount needs a new product id, so a purchase on its way pays what its buyer
 * saw.
 */
export interface CoinPack {
  /** The product id in App Store Connect and in Play Console (the same). */
  productId: string;
  /** What it pays: base and bonus together. */
  coins: number;
  /** The same money at the smallest pack's rate: COIN_BASE_RATE a dollar of
   * the pack's US price, rounded up to whole dollars. */
  base: number;
  /** What a bigger pack adds to that: always there, never a sale (owner,
   * 25 Dec 2026). */
  bonus: number;
}
/** The smallest pack: 2,200 coins for $1.99, so 1,100 a dollar. */
export const COIN_BASE_RATE = 1100;
export const COIN_PACKS: readonly CoinPack[] = [
  {
    productId: "com.litojace.elementarena.coins.1",
    coins: 2200,
    base: 2200,
    bonus: 0,
  },
  {
    productId: "com.litojace.elementarena.coins.2",
    coins: 5800,
    base: 5500,
    bonus: 300,
  },
  {
    productId: "com.litojace.elementarena.coins.3",
    coins: 12000,
    base: 11000,
    bonus: 1000,
  },
  {
    productId: "com.litojace.elementarena.coins.4",
    coins: 28000,
    base: 22000,
    bonus: 6000,
  },
  {
    productId: "com.litojace.elementarena.coins.5",
    coins: 80000,
    base: 55000,
    bonus: 25000,
  },
];
export const isCoinPack = (productId: string) =>
  COIN_PACKS.some((p) => p.productId === productId);

/**
 * TestFlight and App Review buy for free in the stores' sandbox, against the
 * real game: an account is credited at most this many packs a Pacific day
 * there (arena_iap_coins_credit). Real purchases have no limit.
 */
export const SANDBOX_PACKS_A_DAY = 10;
/** The server's answer past it: not credited, not finished, sent again. */
export const SANDBOX_LIMIT_MESSAGE =
  "Test purchases stop at 10 packs a day. This one is safe: it lands the next time you open the game after midnight Pacific.";

/** Coin ledger reasons of the packs (isIapLedgerReason in founder-pack.ts). */
export const COIN_PACK_LEDGER = {
  credit: "iap-coins",
  refund: "iap-coins-refund",
  /** Apple reversed a refund: what it took comes back. */
  restored: "iap-coins-restored",
} as const;

/** GET: what is on sale. POST /apple, /google: a purchase to credit. */
export const COIN_PACKS_API = "/api/coin-packs";

// The app reads both answers below, and stays on phones for years: a field a
// later server adds is ignored, never a reason to refuse a purchase.
export const coinPacksStatusSchema = z.object({
  /** The server switch (COIN_PACKS_ENABLED, off until the owner turns it on). */
  enabled: z.boolean(),
  /** Signed-in players only: guests are asked to save their account. */
  canBuy: z.boolean(),
  /** The UUID the store purchase carries, so the coins go to the account
   * that bought them, whoever is signed in then. Only when canBuy. */
  accountToken: z.string().uuid().nullable(),
  /** The packs on sale and what each pays. The app shows those it can draw
   * and the store gives a price for. */
  packs: z.array(
    z.object({
      productId: z.string().min(1).max(100),
      coins: z.number().int().positive(),
      base: z.number().int().positive(),
      bonus: z.number().int().nonnegative(),
    }),
  ),
});
export type CoinPacksStatus = z.infer<typeof coinPacksStatusSchema>;

/**
 * The server's answer to a purchase it has dealt with: the app finishes the
 * store's transaction on this, and on nothing else.
 */
export const coinCreditSchema = z.object({
  /**
   * - credited: the coins are in the caller's wallet;
   * - other: they went to the game account that bought them, not this one;
   * - refunded: the store gave the money back, so there are no coins.
   */
  outcome: z.enum(["credited", "other", "refunded"]),
  /** What the purchase paid the caller. */
  coins: z.number().int().nonnegative(),
  /** The buyer's app hears of it for the first time: thank the player. */
  first: z.boolean(),
  /** The caller's coins now. */
  balance: z.number().int().nonnegative(),
});
export type CoinCredit = z.infer<typeof coinCreditSchema>;
