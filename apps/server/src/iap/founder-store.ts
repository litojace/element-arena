import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { founderGrantSchema } from "../../../../packages/shared/src/founder-pack.js";
import { rpcError } from "../accounts.js";
import type { StoreRevocation, VerifiedPurchase } from "./purchase.js";

/**
 * What the grant answers (migration 20261218180000): the reply a player
 * gets, plus `otherAccount` when the purchase's token isn't the caller's.
 * The routes turn that into a 409; players never get this shape.
 */
export const storeGrantSchema = founderGrantSchema
  .extend({ otherAccount: z.literal(true).optional() })
  .strict();
export type StoreGrant = z.infer<typeof storeGrantSchema>;

/**
 * The Founder pack's records (migration 20261215120000), with the service
 * role: players never call these functions themselves.
 */
export interface FounderStore {
  /** The player's purchase token, made on first ask (refuses guests). */
  accountToken(playerId: string): Promise<string>;
  owned(playerId: string): Promise<boolean>;
  /**
   * Grant a purchase to the owner of its account token. `caller` is the
   * signed-in player who sent it (null for a store notification): the
   * answer is about them, with `otherAccount` when the token is someone
   * else's (migration 20261218180000). Nothing ever moves to the caller.
   */
  grant(purchase: VerifiedPurchase, caller: string | null): Promise<StoreGrant>;
  /**
   * Whether the player's app hears of this purchase for the first time: true
   * once per purchase, for its buyer alone, however it was granted
   * (migration 20261224210000). Grants nothing.
   */
  tell(purchase: VerifiedPurchase, playerId: string): Promise<boolean>;
  revoke(r: StoreRevocation): Promise<RevokeResult>;
  /** Keep a store notification; true the first time it is seen. */
  noticeSeen(n: {
    store: "apple" | "google";
    id: string;
    kind: string;
    transactionId: string | null;
  }): Promise<boolean>;
}
export interface RevokeResult {
  found: boolean;
  duplicate?: boolean;
  takenBack?: number;
  clawbackDue?: number;
}

export function supabaseFounderStore(): FounderStore | undefined {
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return undefined;
  const db = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const rpc = async (name: string, args: Record<string, unknown>) => {
    const result = await db.rpc(name, args);
    if (result.error) throw rpcError(name, result.error, result.status);
    return result.data as unknown;
  };
  return {
    accountToken: async (playerId) =>
      String(await rpc("arena_iap_account_token", { p_player: playerId })),
    owned: async (playerId) =>
      (await rpc("arena_iap_founder_owned", { p_player: playerId })) === true,
    grant: async (p, caller) =>
      storeGrantSchema.parse(
        await rpc("arena_iap_founder_grant", {
          p: {
            store: p.store,
            transactionId: p.transactionId,
            originalTransactionId: p.originalTransactionId,
            token: p.token,
            productId: p.productId,
            environment: p.environment,
            purchasedAt: p.purchasedAt,
            receipt: p.receipt,
            caller,
          },
        }),
      ),
    tell: async (p, playerId) =>
      (await rpc("arena_iap_founder_tell", {
        p: {
          store: p.store,
          transactionId: p.transactionId,
          player: playerId,
        },
      })) === true,
    revoke: async (r) =>
      (await rpc("arena_iap_founder_revoke", {
        p: { store: r.store, transactionId: r.transactionId },
      })) as RevokeResult,
    noticeSeen: async (n) =>
      (await rpc("arena_iap_notification_seen", { p: n })) === true,
  };
}
