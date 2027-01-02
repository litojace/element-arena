/**
 * What the game server and the app say to each other about achievements
 * (docs/achievements-server.md):
 *
 * - GET  /api/achievements        -> AchievementState
 * - POST /api/achievements/claim  {refs} or {all: true} -> AchievementClaimed
 *
 * The server alone counts and pays. The app shows `done` and `claimed` as
 * they come, and uses `counts` only for a card's progress.
 */
import { z } from "zod";
import { COSMETIC_TIERS } from "../cosmetic-tier.js";
import { ACHIEVEMENT_REF } from "./refs.js";

const ref = z.string().regex(ACHIEVEMENT_REF);

/** A secret's words: sent only once it is found, so in every language. */
export const achievementWordsSchema = z.object({
  name: z.string().min(1),
  goal: z.string().min(1),
});
export const ACHIEVEMENT_LANGUAGES = [
  "en",
  "vi",
  "es",
  "zh-Hans",
  "ja",
  "ko",
] as const;
export type AchievementLanguage = (typeof ACHIEVEMENT_LANGUAGES)[number];

/** A secret this player has found. The app knows none of it beforehand. */
export const foundSecretSchema = z.object({
  ref,
  tier: z.enum(COSMETIC_TIERS),
  coins: z.number().int().nonnegative(),
  titles: z.array(z.string()),
  items: z.array(z.string()),
  words: z.record(z.enum(ACHIEVEMENT_LANGUAGES), achievementWordsSchema),
});
export type FoundSecret = z.infer<typeof foundSecretSchema>;

export const achievementStateSchema = z.object({
  /** How far each catalogue metric is. */
  counts: z.record(z.string(), z.number().int().nonnegative()),
  /** Refs reached: steps, milestones, section gifts and found secrets. */
  done: z.array(ref),
  /** Refs already paid, all of them in `done` too. */
  claimed: z.array(ref),
  /** Medals in all: steps reached, found secrets included. */
  medals: z.number().int().nonnegative(),
  secrets: z.object({
    /** Found and hidden together. */
    total: z.number().int().nonnegative(),
    found: z.array(foundSecretSchema),
    /**
     * The hint keys of the others: the app has each hint's words under its
     * key, and no more than that is ever said of them.
     */
    hidden: z.array(z.string()),
  }),
});
export type AchievementState = z.infer<typeof achievementStateSchema>;

/** The most refs one claim takes: more than the whole catalogue has. */
export const ACHIEVEMENT_CLAIM_MOST = 400;
/** Some refs, or for CLAIM ALL everything that waits, as the server sees it. */
export const achievementClaimSchema = z.union([
  z.strictObject({ refs: z.array(ref).min(1).max(ACHIEVEMENT_CLAIM_MOST) }),
  z.strictObject({ all: z.literal(true) }),
]);

/**
 * What became of one ref:
 * - `paid`: paid now, with what it gave;
 * - `already`: paid before, with what it gave then (a retry after a lost
 *   answer lands here: show it as claimed, not as an error);
 * - `not-yet`: not reached;
 * - `unknown`: no such ref here (an app older or newer than the server);
 * - `unavailable`: its gift can't be given right now. Nothing was paid or
 *   recorded: it can be claimed later.
 */
export const achievementOutcomeSchema = z.enum([
  "paid",
  "already",
  "not-yet",
  "unknown",
  "unavailable",
]);
export type AchievementOutcome = z.infer<typeof achievementOutcomeSchema>;
export const achievementReceiptSchema = z.object({
  ref,
  outcome: achievementOutcomeSchema,
  coins: z.number().int().nonnegative(),
  titles: z.array(z.string()),
  /** Things to wear it gave, in the Wardrobe now. */
  items: z.array(z.string()),
  /** Promised, but not in the game yet: given by itself the day they are. */
  owed: z.array(z.string()),
});
export type AchievementReceipt = z.infer<typeof achievementReceiptSchema>;

export const achievementClaimedSchema = z.object({
  /** One for each ref asked, in the order asked (all: each that waited). */
  claims: z.array(achievementReceiptSchema),
  /** New coins paid by this call, in all. */
  coins: z.number().int().nonnegative(),
  /** The wallet after it. */
  balance: z.number().int(),
  /** Everything as it stands now: no second request needed. */
  state: achievementStateSchema,
});
export type AchievementClaimed = z.infer<typeof achievementClaimedSchema>;
