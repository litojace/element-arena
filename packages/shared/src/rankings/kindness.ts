import type { CosmeticTier } from "../cosmetic-tier.js";

/**
 * Kindness (docs/rankings-2-0.md): how many DIFFERENT registered people
 * honored a player. People, not honors: two friends swapping honors stay at
 * one. Nobody is ever ranked against anybody by it. The database gives the
 * titles (migration 20270102200000_rankings.sql, which keeps the same
 * numbers: tests/integration/rankings.test.ts).
 */
export interface KindnessRank {
  name: string;
  at: number;
  tier: CosmeticTier;
  /** Reaching it gives the title of this name. */
  title: boolean;
}
export const KINDNESS_RANKS: readonly KindnessRank[] = [
  { name: "Good Egg", at: 3, tier: "common", title: false },
  { name: "Ray of Sunshine", at: 8, tier: "rare", title: true },
  { name: "Everybody's Favorite", at: 20, tier: "epic", title: true },
];
