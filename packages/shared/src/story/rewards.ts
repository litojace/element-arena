/**
 * Story rewards: the ref each is paid under, and the receipt the game
 * server sends the database when a stage is won
 * (supabase/migrations/20261218120000_story_progress.sql,
 * arena_story_record_stage).
 *
 * Nothing is paid twice (docs/story/04-systems.md, section 2): a reward's
 * ref is one claim row per account (`arena_story_claims`, the first
 * guard), and each ledger it pays through refuses the same ref again
 * (coins: `arena_coin_ledger` unique (player, reason, ref); XP:
 * `arena_xp_ledger`; shards: `arena_mythic_shard_ledger`), with reason or
 * source "story". A replay can add stars and pays nothing here.
 */
import { z } from "zod";
import type { CharacterId } from "../index.js";
import type {
  StoryChapter,
  StoryChapterId,
  StoryReward,
  StoryStageId,
} from "./types.js";

/** The ref a stage's first clear is paid under. */
export const stageRef = (stage: StoryStageId) => `stage:${stage}`;
/** The ref a chapter's star chest is paid under. */
export const chestRef = (chapter: StoryChapterId, stars: number) =>
  `chest:${chapter}:${stars}`;

/** One reward as the database pays it: plain amounts and names. */
export const storyPayoutSchema = z
  .object({
    ref: z.string().max(64),
    coins: z.number().int().nonnegative(),
    xp: z.number().int().nonnegative(),
    shards: z.number().int().nonnegative(),
    titles: z.array(z.string()),
    items: z.array(z.string()),
  })
  .strict();
export type StoryPayout = z.infer<typeof storyPayoutSchema>;

export const payoutOf = (ref: string, reward: StoryReward): StoryPayout => ({
  ref,
  coins: reward.coins ?? 0,
  xp: reward.xp ?? 0,
  shards: reward.shards ?? 0,
  titles: (reward.titles ?? []).map((t) => t.id),
  items: (reward.items ?? []).map((t) => t.id),
});

/**
 * A won stage, as the game server sends it to the database (service role
 * only): who, which stage, the star bits the fight earned, the seconds it
 * took, the champion it was won with (who the shards go to), the first
 * clear's reward, every chest of the chapter (the database pays those the
 * chapter's stars now reach) and the friendship levels due, each once.
 */
export interface StoryStageReceipt {
  accountId: string;
  stageId: StoryStageId;
  chapterId: StoryChapterId;
  stars: number;
  seconds: number;
  champion: CharacterId;
  /** The stage's Encore: saved, and pays nothing of its own (its rewards are sets, later). */
  encore: boolean;
  firstClear: StoryPayout;
  chests: (StoryPayout & { stars: number })[];
  /** The friendship levels due with this win (friendship.ts friendPayoutsDue). */
  friends: (StoryPayout & { champion: CharacterId })[];
}

/**
 * What the database answers: the stage's star bits after this fight (only
 * ever more), the bits this fight added, and the rewards this call paid
 * (none on a replay; shards as given, 0 when the champion's bar is full).
 */
export const storyStageRecordedSchema = z
  .object({
    stars: z.number().int().min(1).max(7),
    added: z.number().int().min(0).max(7),
    /** The stage's Encore has been won (by this fight or before). */
    encore: z.boolean(),
    paid: z.array(storyPayoutSchema),
  })
  .strict();
export type StoryStageRecorded = z.infer<typeof storyStageRecordedSchema>;

export function storyStageReceipt(
  chapter: StoryChapter,
  won: {
    accountId: string;
    stageId: StoryStageId;
    stars: number;
    seconds: number;
    champion: CharacterId;
    encore: boolean;
  },
  friends: StoryStageReceipt["friends"] = [],
): StoryStageReceipt {
  const stage = chapter.stages.find((s) => s.id === won.stageId);
  if (!stage)
    throw new Error(
      `Story receipt: stage ${won.stageId} is not in chapter ${chapter.id}`,
    );
  return {
    ...won,
    chapterId: chapter.id,
    firstClear: payoutOf(stageRef(stage.id), stage.firstClear),
    chests: chapter.chests.map((c) => ({
      ...payoutOf(chestRef(chapter.id, c.stars), c.reward),
      stars: c.stars,
    })),
    friends,
  };
}

/** Everything a chapter's stages and chests pay, once each. */
export function storyChapterTotals(chapter: StoryChapter) {
  const rewards = [
    ...chapter.stages.map((s) => s.firstClear),
    ...chapter.chests.map((c) => c.reward),
  ];
  const sum = (key: "coins" | "xp" | "shards") =>
    rewards.reduce((n, r) => n + (r[key] ?? 0), 0);
  return { coins: sum("coins"), xp: sum("xp"), shards: sum("shards") };
}
