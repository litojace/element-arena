import { FIGHTER_IDS, type CharacterId } from "@arena/shared";
import {
  MASTERY_TIERS,
  masteryTier,
  type Progress,
} from "../../../../../packages/shared/src/accounts";

/**
 * What the Mastery tab says about each fighter, from a player's records.
 * Numbers only (no DOM, no words); every threshold is MASTERY_TIERS'.
 */
export type MasteryTier = (typeof MASTERY_TIERS)[number];
export type TierName = MasteryTier["name"];

export interface MasteryEntry {
  id: CharacterId;
  /** Every match played with the fighter, and how many were won. */
  matches: number;
  wins: number;
  /** The matches that count for mastery (MASTERY_RULE: Easy bots don't). */
  counted: number;
  /** The tier reached (null before Bronze) and the one after it (null at
   * the top). */
  tier: MasteryTier | null;
  next: MasteryTier | null;
  /** Matches still needed for `next` (0 at the top). */
  left: number;
}

export function masteryEntry(
  id: CharacterId,
  progress: Progress | null,
): MasteryEntry {
  const record = progress?.fighters[id];
  const matches = record?.matches ?? 0;
  const counted = record?.mastery ?? matches;
  const next = MASTERY_TIERS.find((t) => counted < t.matches) ?? null;
  return {
    id,
    matches,
    wins: record?.wins ?? 0,
    counted,
    tier: masteryTier(counted),
    next,
    left: next ? next.matches - counted : 0,
  };
}

/** Every fighter, in the order every screen lists them. */
export const masteryEntries = (progress: Progress | null) =>
  FIGHTER_IDS.map((id) => masteryEntry(id, progress));

/** How many fighters stand on each tier now (the highest each reached). */
export const masteryTally = (entries: MasteryEntry[]) =>
  MASTERY_TIERS.map((tier) => ({
    tier,
    fighters: entries.filter((e) => e.tier === tier).length,
  }));

/**
 * The fighters closest to a tier: fewest matches left first, then the most
 * played. Before the first match that is nobody, so your Lobby fighter
 * opens the road.
 */
export function masteryGoals(
  entries: MasteryEntry[],
  lobbyFighter: CharacterId,
  max = 3,
) {
  const started = entries.filter((e) => e.next && e.counted > 0);
  if (!started.length)
    return entries.filter((e) => e.next && e.id === lobbyFighter);
  return started
    .sort((a, b) => a.left - b.left || b.counted - a.counted)
    .slice(0, max);
}
