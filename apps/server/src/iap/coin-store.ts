import { z } from "zod";
import {
  coinCreditSchema,
  type CoinCredit,
} from "../../../../packages/shared/src/coin-packs.js";
import { iapDatabase } from "./database.js";
import type { StoreRevocation, VerifiedPurchase } from "./purchase.js";

/** The database's answer: a credit, or a sandbox purchase past the day's
 * limit (SANDBOX_PACKS_A_DAY), which it didn't record. */
export type CoinsCredited = CoinCredit | { outcome: "limit" };
const creditedSchema = z.union([
  coinCreditSchema,
  z.object({ outcome: z.literal("limit") }),
]);
const revokedSchema = z.object({
  found: z.boolean(),
  duplicate: z.boolean().optional(),
  takenBack: z.number().int().optional(),
  clawbackDue: z.number().int().optional(),
});
export type CoinsRevoked = z.infer<typeof revokedSchema>;
const restoredSchema = z.object({
  restored: z.boolean(),
  coins: z.number().int(),
});
export type CoinsRestored = z.infer<typeof restoredSchema>;

/**
 * The coin packs' records (migration 20261226130000), with the service role:
 * players never call these functions themselves.
 */
export interface CoinStore {
  /**
   * Credit a purchase to the owner of its account token, once per store
   * transaction. `caller` is the signed-in player who sent it (null for a
   * store notification); the answer is about them.
   */
  credit(
    purchase: VerifiedPurchase,
    caller: string | null,
  ): Promise<CoinsCredited>;
  /**
   * The store gave the money back. Given the whole purchase, one that was
   * never credited is kept as refunded, so its receipt pays nothing later.
   */
  revoke(refunded: VerifiedPurchase | StoreRevocation): Promise<CoinsRevoked>;
  /** Apple reversed a refund: the purchase counts again. */
  restore(purchase: VerifiedPurchase): Promise<CoinsRestored>;
}

const record = (p: VerifiedPurchase) => ({
  store: p.store,
  transactionId: p.transactionId,
  token: p.token,
  productId: p.productId,
  quantity: p.quantity,
  environment: p.environment,
  purchasedAt: p.purchasedAt,
  receipt: p.receipt,
});

export function supabaseCoinStore(): CoinStore | undefined {
  const rpc = iapDatabase();
  if (!rpc) return undefined;
  return {
    credit: async (purchase, caller) =>
      creditedSchema.parse(
        await rpc("arena_iap_coins_credit", {
          p: { ...record(purchase), caller },
        }),
      ),
    revoke: async (refunded) =>
      revokedSchema.parse(
        await rpc("arena_iap_coins_revoke", {
          p:
            "productId" in refunded
              ? record(refunded)
              : {
                  store: refunded.store,
                  transactionId: refunded.transactionId,
                },
        }),
      ),
    restore: async (purchase) =>
      restoredSchema.parse(
        await rpc("arena_iap_coins_restore", { p: record(purchase) }),
      ),
  };
}
