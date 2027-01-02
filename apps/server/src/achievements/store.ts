/**
 * Achievements in the database (migration
 * 20270102180000_achievements_2_0.sql), through the service role: how far a
 * player is, a claim checked and paid in one transaction, and the counts
 * only this server knows when a fight ends.
 */
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { achievementReceiptSchema } from "../../../../packages/shared/src/achievements/api.js";
import { rpcError } from "../accounts.js";
import type { DeedReceipt } from "./deeds.js";
import type { AchievementPlan } from "./plan.js";

const standingSchema = z.object({
  counts: z.record(z.string(), z.number()),
  done: z.array(z.string()),
  claimed: z.array(z.string()),
  medals: z.number().int(),
});
/** Where a player stands, secrets included: never sent as it is (state.ts). */
export type Standing = z.infer<typeof standingSchema>;
const claimedSchema = z.object({
  claims: z.array(achievementReceiptSchema.extend({ ref: z.string() })),
  coins: z.number().int(),
  balance: z.number().int(),
  state: standingSchema,
});
export type ClaimAnswer = z.infer<typeof claimedSchema>;

export interface AchievementStore {
  standing(accountId: string, plan: AchievementPlan): Promise<Standing>;
  claim(
    accountId: string,
    /** Null: everything that waits. */
    refs: readonly string[] | null,
    plan: AchievementPlan,
  ): Promise<ClaimAnswer>;
  count(receipt: DeedReceipt): Promise<void>;
}

/** Calls one database function as the service role. */
export type ServiceCall = (
  name: string,
  args: Record<string, unknown>,
) => Promise<unknown>;

export const achievementStore = (call: ServiceCall): AchievementStore => ({
  async standing(accountId, plan) {
    return standingSchema.parse(
      await call("arena_achievements", {
        p_player: accountId,
        p_catalogue: plan,
      }),
    );
  },
  async claim(accountId, refs, plan) {
    return claimedSchema.parse(
      await call("arena_claim_achievements", {
        p_player: accountId,
        p_refs: refs,
        p_catalogue: plan,
      }),
    );
  },
  async count(receipt) {
    await call("arena_count_deeds", { p: receipt });
  },
});

/** The store on Supabase, or undefined without the service role's settings. */
export function supabaseAchievementStore(): AchievementStore | undefined {
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return undefined;
  const db = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return achievementStore(async (name, args) => {
    const r = await db.rpc(name, args);
    if (r.error) throw rpcError(name, r.error, r.status);
    return r.data as unknown;
  });
}
