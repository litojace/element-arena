/**
 * The rankings in the database (migration 20270102200000_rankings.sql),
 * through the service role: one player's counts and their friends'.
 */
import { createClient } from "@supabase/supabase-js";
import {
  rankingsSchema,
  type Rankings,
} from "../../../../packages/shared/src/rankings/api.js";
import { rpcError } from "../accounts.js";

export interface RankingStore {
  /** Counted for the account the server signed in, never one it was sent. */
  of(accountId: string): Promise<Rankings>;
}

/** The store on Supabase, or undefined without the service role's settings. */
export function supabaseRankingStore(): RankingStore | undefined {
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return undefined;
  const db = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return {
    async of(accountId) {
      const r = await db.rpc("arena_rankings", { p_player: accountId });
      if (r.error) throw rpcError("arena_rankings", r.error, r.status);
      return rankingsSchema.parse(r.data);
    },
  };
}
