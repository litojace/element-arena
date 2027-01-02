import { z } from "zod";
import { avatarField } from "../accounts.js";

/**
 * GET /api/rankings: the signed-in player's counts, and what their friends'
 * boards compare. Nothing else about a friend is sent: a name, an avatar,
 * their PvP rank and these counts.
 */
const count = z.number().int().nonnegative();
/** What can be compared with a friend. */
const comparedSchema = z.object({
  /** The highest Spire floor. */
  spire: count,
  /** Kinds of fish in the book. */
  fishing: count,
  /** Days won beside a friend. */
  together: count,
  /** Wins against people, by champion. */
  wins: z.record(z.string(), count),
});
export const rankingsSchema = z.object({
  me: comparedSchema.extend({
    /** Different people who honored you. Yours alone, never compared. */
    kindness: count,
    /** Matches that count for mastery, by champion. */
    mastery: z.record(z.string(), count),
  }),
  friends: z.array(
    comparedSchema.extend({
      id: z.string(),
      name: z.string(),
      avatar: avatarField,
      /** Their PvP rank, as Ranks already tells friends; null while placing. */
      rank: z.string().nullable().optional(),
    }),
  ),
});
export type Rankings = z.infer<typeof rankingsSchema>;
export type RankedFriend = Rankings["friends"][number];
export type ComparedCounts = z.infer<typeof comparedSchema>;
