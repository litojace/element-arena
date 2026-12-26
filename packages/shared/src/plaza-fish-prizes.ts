import type { PlazaFishRarity } from "./plaza-fish.js";

/**
 * A prize that comes up with a catch, on top of the fish (owner, 26 Dec
 * 2026): a little XP, a few coins, or one Void Shard for the champion being
 * played, about as rare as a Legendary. One prize a catch at most, only for
 * catches that count (PLAZA_FISHING.perDay). The game server rolls it, the
 * database pays it once a catch and caps the day (`perDay`, `most`:
 * migration 20261226120000_plaza_fish_prizes.sql, kept equal by
 * tests/integration/plaza-fish-prizes.test.ts). The sums:
 * docs/plaza-economy.md, "A prize with a catch".
 */
export type PlazaFishPrizeKind = "shard" | "coins" | "xp";
export const PLAZA_FISH_PRIZE = {
  /** Percent of catches of each rarity that bring each prize. */
  chance: {
    common: { shard: 0.8, coins: 10, xp: 24 },
    uncommon: { shard: 1, coins: 14, xp: 26 },
    rare: { shard: 2, coins: 18, xp: 30 },
    legendary: { shard: 8, coins: 30, xp: 40 },
  },
  /** How much of it. */
  amount: {
    common: { shard: 1, coins: 3, xp: 10 },
    uncommon: { shard: 1, coins: 5, xp: 15 },
    rare: { shard: 1, coins: 10, xp: 25 },
    legendary: { shard: 1, coins: 25, xp: 60 },
  },
  /** The most a Pacific day pays of each. */
  perDay: { shard: 2, coins: 60, xp: 300 },
  /** The most one catch pays of each (the database refuses more). */
  most: { shard: 1, coins: 25, xp: 60 },
  /** A shard no champion of yours can take (every Mythical owned, or every
   * bar full) is paid as this many coins, outside the coins' own cap. */
  shardAsCoins: 20,
} as const satisfies {
  chance: Record<PlazaFishRarity, Record<PlazaFishPrizeKind, number>>;
  amount: Record<PlazaFishRarity, Record<PlazaFishPrizeKind, number>>;
  perDay: Record<PlazaFishPrizeKind, number>;
  most: Record<PlazaFishPrizeKind, number>;
  shardAsCoins: number;
};
export interface PlazaFishPrize {
  kind: PlazaFishPrizeKind;
  amount: number;
}
/** What the database paid with a catch, as the angler hears it. */
export interface PlazaFishPaid extends PlazaFishPrize {
  /** The catch (PlazaRecord.receipt), so a catch's card shows its own. */
  receipt: string;
  /** Shards: the champion whose bar took it. */
  champion?: string;
}
/** The prize a catch of `rarity` brings, for a random `r` in [0, 1). */
export function plazaFishPrize(
  r: number,
  rarity: PlazaFishRarity,
): PlazaFishPrize | null {
  let left = Math.min(Math.max(r, 0), 0.999999) * 100;
  for (const kind of ["shard", "coins", "xp"] as const) {
    left -= PLAZA_FISH_PRIZE.chance[rarity][kind];
    if (left < 0)
      return { kind, amount: PLAZA_FISH_PRIZE.amount[rarity][kind] };
  }
  return null;
}
