import { z } from "zod";

/**
 * The Founder pack: a supporter pack sold for real money through the App
 * Store and Google Play (owner, 15 Dec 2026; docs/founder-pack.md).
 *
 * One non-consumable, once per account: 6,000 coins plus three cosmetics
 * only the pack gives (a frame, an aura and a title). The price is never
 * written here: the client shows the store's own localized price string.
 *
 * The client, the server and the migration read this one entry. The
 * cosmetic ids are the rows the migration adds to arena_shop_items (never
 * on sale) and arena_titles; their art belongs to the Founder cosmetics
 * design and is drawn by the existing renderers under these ids.
 */
export const FOUNDER_PACK = {
  /** The product id in App Store Connect and in Play Console (the same). */
  productId: "com.litojace.elementarena.founder",
  /** Up from 5,000 (owner, 15 Dec); the grant migration says the same. */
  coins: 6000,
  frameId: "founder-frame",
  auraId: "founder-aura",
  title: "Founder",
} as const;

/** The pack's Look pieces, as arena_owned_items rows. */
export const FOUNDER_ITEM_IDS = [
  FOUNDER_PACK.frameId,
  FOUNDER_PACK.auraId,
] as const;

/**
 * Coin ledger reasons for real-money purchases. They are not "coins
 * earned": no daily cap or reward statistic counts them (each sums its own
 * reason), and economy reviews leave out every reason starting `iap-`.
 */
export const IAP_LEDGER = {
  grant: "iap-founder",
  refund: "iap-founder-refund",
} as const;
export const isIapLedgerReason = (reason: string) => reason.startsWith("iap-");

/** The stores the pack is sold in. */
export const IAP_STORES = ["apple", "google"] as const;
export type IapStore = (typeof IAP_STORES)[number];

/** GET /api/founder: whether the pack is on sale and whether you own it. */
export const founderStatusSchema = z
  .object({
    /** The server switch (off until the owner turns it on). */
    enabled: z.boolean(),
    /** Granted to this account and not refunded. */
    owned: z.boolean(),
    /** Signed-in players only: guests are asked to save their account. */
    canBuy: z.boolean(),
    /**
     * The UUID the store purchase carries (Apple `appAccountToken`, Google
     * `obfuscatedAccountId`), so the server grants the account that bought
     * it, whoever is signed in when the receipt arrives. Only when canBuy.
     */
    accountToken: z.string().uuid().nullable(),
  })
  .strict();
export type FounderStatus = z.infer<typeof founderStatusSchema>;

/** POST /api/founder/apple: a StoreKit 2 signed transaction (JWS). */
export const appleReceiptSchema = z
  .object({ jws: z.string().min(20).max(60_000) })
  .strict();
/** POST /api/founder/google: a Play Billing purchase. */
export const googleReceiptSchema = z
  .object({
    productId: z.string().min(1).max(100),
    purchaseToken: z.string().min(10).max(4096),
  })
  .strict();

/** The server's answer to a receipt: finish the store transaction on 200. */
export const founderGrantSchema = z
  .object({
    owned: z.boolean(),
    /** This receipt was already counted (a resend, a restore). */
    duplicate: z.boolean(),
    /** The signed-in player's coins after the grant. */
    balance: z.number().int().nonnegative(),
    /**
     * The purchase belongs to another game account: its account token is
     * not the signed-in player's (one store account, two game accounts).
     * It stays with that account; `owned` and `balance` are the signed-in
     * player's own, and nothing was granted to them. Absent from a server
     * before migration 20261218180000.
     */
    otherAccount: z.boolean().optional(),
  })
  .strict();
export type FounderGrant = z.infer<typeof founderGrantSchema>;
