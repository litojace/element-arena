import { z } from "zod";

/**
 * The Founder pack: a supporter pack sold for real money through the App
 * Store and Google Play (owner, 15 Dec 2026; docs/founder-pack.md).
 *
 * One non-consumable, once per account: 12,000 coins plus three cosmetics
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
  /** Up from 6,000 (owner, 1 Jan 2027); the grant migration says the same. */
  coins: 12000,
  frameId: "founder-frame",
  auraId: "founder-aura",
  title: "Founder",
} as const;

/**
 * A real purchase from before that was granted 6,000 coins gets the other
 * 6,000, once (migration 20270101130000, which holds the same numbers).
 */
export const FOUNDER_TOP_UP = { granted: 6000, coins: 6000 } as const;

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
  /** FOUNDER_TOP_UP. */
  topUp: "iap-founder-topup",
} as const;
export const isIapLedgerReason = (reason: string) => reason.startsWith("iap-");

/** The stores the pack is sold in. */
export const IAP_STORES = ["apple", "google"] as const;
export type IapStore = (typeof IAP_STORES)[number];

/**
 * What an app adds to GET /api/founder to say it shows no card while the
 * store gives no price. App Store version 1.0 doesn't send it: it would show
 * a Buy that can't be pressed, so the server tells it the pack isn't on sale.
 */
export const FOUNDER_HIDES_UNPRICED = { unpriced: "hidden" } as const;
/** The path the app asks, with the above. */
export const FOUNDER_STATUS_PATH = `/api/founder?${new URLSearchParams(FOUNDER_HIDES_UNPRICED)}`;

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

/**
 * GET: FOUNDER_TOP_UP's thank-you still to show. POST to `/seen`: it is on
 * the player's screen, so it never comes again.
 */
export const FOUNDER_GIFT_API = "/api/founder/gift";
// Apps read this for years: a field a later server adds is ignored.
export const founderGiftSchema = z.object({
  /** The coins to thank the player for; 0 when there is nothing to show. */
  coins: z.number().int().nonnegative(),
});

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
    /**
     * The buyer's app was told of this purchase before (a resend, a
     * restore). False once per purchase, even when a store notification had
     * granted it first: the app then thanks its player.
     */
    duplicate: z.boolean(),
    /** Coins after the grant. */
    balance: z.number().int().nonnegative(),
  })
  .strict();
export type FounderGrant = z.infer<typeof founderGrantSchema>;
