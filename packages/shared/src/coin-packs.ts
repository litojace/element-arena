import { z } from "zod";

/**
 * Coin packs: coins for real money through the App Store and Google Play, as
 * often as a player likes (owner, 25 Dec 2026; docs/coin-packs.md). They are
 * consumables: each purchase is credited once and then finished, and nothing
 * is left to restore.
 *
 * The prices are never written here: the client shows the store's own
 * localized price string. The database pays what its arena_iap_coin_packs
 * says (migration 20261226130000), the same numbers
 * (tests/integration/coin-packs.test.ts). To change what a pack pays, sell a
 * new product id, so a purchase on its way pays what its buyer saw.
 */
export interface CoinPack {
  /** The product id in App Store Connect and in Play Console (the same). */
  productId: string;
  coins: number;
}
export const COIN_PACKS: readonly CoinPack[] = [
  { productId: "com.litojace.elementarena.coins.1", coins: 1100 },
  { productId: "com.litojace.elementarena.coins.2", coins: 2900 },
  { productId: "com.litojace.elementarena.coins.3", coins: 6000 },
  { productId: "com.litojace.elementarena.coins.4", coins: 12500 },
  { productId: "com.litojace.elementarena.coins.5", coins: 33000 },
];
export const isCoinPack = (productId: string) =>
  COIN_PACKS.some((p) => p.productId === productId);

/** Coin ledger reasons of the packs (isIapLedgerReason in founder-pack.ts). */
export const COIN_PACK_LEDGER = {
  credit: "iap-coins",
  refund: "iap-coins-refund",
  /** Apple reversed a refund: what it took comes back. */
  restored: "iap-coins-restored",
} as const;

/** GET: what is on sale. POST /apple, /google: a purchase to credit. */
export const COIN_PACKS_API = "/api/coin-packs";

export const coinPacksStatusSchema = z
  .object({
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
      z
        .object({
          productId: z.string().min(1).max(100),
          coins: z.number().int().positive(),
        })
        .strict(),
    ),
  })
  .strict();
export type CoinPacksStatus = z.infer<typeof coinPacksStatusSchema>;

/**
 * The server's answer to a purchase it has dealt with: the app finishes the
 * store's transaction on this, and on nothing else.
 */
export const coinCreditSchema = z
  .object({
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
  })
  .strict();
export type CoinCredit = z.infer<typeof coinCreditSchema>;
