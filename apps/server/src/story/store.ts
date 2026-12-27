/**
 * Story progress in the database (migration
 * Story progress in the database (migration
 * 20261218120000_story_progress.sql, with the champions each stage was won
 * with since 20261222120000_story_friendship.sql), through the service role: a
 * player's progress, read to check a stage is open, a won stage, saved
 * and paid once, and the claims a player card's stamps are read from
 * (migration 20261223230000_story_stamps.sql). Players read their own
 * through their login (arena_story_state, in service.ts), never through
 * this.
 */
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import {
  storyProgressSchema,
  type StoryProgress,
} from "../../../../packages/shared/src/story/progress.js";
import {
  storyStageRecordedSchema,
  type StoryStageReceipt,
  type StoryStageRecorded,
} from "../../../../packages/shared/src/story/rewards.js";
import { rpcError } from "../accounts.js";

export interface StoryStore {
  progressOf(accountId: string): Promise<StoryProgress>;
  recordStage(receipt: StoryStageReceipt): Promise<StoryStageRecorded>;
  /** Which of `refs` the player has claimed; refused unless `viewer` is them or a friend. */
  claimed(viewer: string, player: string, refs: string[]): Promise<string[]>;
}

/** The store on Supabase, or undefined without the service role's settings. */
export function supabaseStoryStore(): StoryStore | undefined {
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return undefined;
  const db = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const call = async (name: string, args: Record<string, unknown>) => {
    const r = await db.rpc(name, args);
    if (r.error) throw rpcError(name, r.error, r.status);
    return r.data as unknown;
  };
  return {
    async progressOf(accountId) {
      return storyProgressSchema.parse(
        await call("arena_story_progress_of", {
          p_player: accountId,
          p_won_as: true,
        }),
      );
    },
    async recordStage(receipt) {
      return storyStageRecordedSchema.parse(
        await call("arena_story_record_stage", { p: receipt }),
      );
    },
    async claimed(viewer, player, refs) {
      return z.array(z.string()).parse(
        await call("arena_story_claimed", {
          p_viewer: viewer,
          p_player: player,
          p_refs: refs,
        }),
      );
    },
  };
}
