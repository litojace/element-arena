/**
 * Counts only this server knows when something ends, for the achievements
 * (arena_count_deeds). What the database writes down anyway (matches, raids,
 * floors, fish) it counts itself. A new one is a line here and its name in
 * docs/achievements-server.md.
 */
import type { ActivityReceipt } from "../../../../packages/shared/src/shop.js";

export interface DeedReceipt {
  /** Counted once, however often it is sent. */
  id: string;
  players: {
    accountId: string;
    /** Added to the player's counters. */
    add?: Record<string, number>;
    /** Kept when higher than what they had. */
    most?: Record<string, number>;
  }[];
}

/** The most one fight adds, so nobody gains by dashing on the spot. */
const A_FIGHT = { dashes: 40, orbs: 20 } as const;

/** What a match or a raid adds for those who played it through. */
export function fightDeeds(receipt: ActivityReceipt): DeedReceipt {
  return {
    id: receipt.id,
    players: receipt.players
      .filter((p) => p.participated !== false && !p.abandoned)
      .map((p) => ({
        accountId: p.accountId,
        add: {
          ultimates: p.ults ?? 0,
          skills: p.skillUses,
          healed: Math.round(p.healed ?? 0),
          minutes: Math.round(p.activeSeconds / 60),
          dashes: Math.min(A_FIGHT.dashes, p.dashes ?? 0),
          "fight-orbs": Math.min(A_FIGHT.orbs, p.orbs ?? 0),
        },
        most: {
          "ultimates-most": p.ults ?? 0,
          // Once won, and no more: an Arcade match isn't saved with who was
          // beaten, so the three wins a day can't be told.
          ...(p.arcade && p.won ? { [`arcade-won:${p.arcade}`]: 1 } : {}),
        },
      })),
  };
}

/** A catch the line never left the green for; null for any other. */
export function catchDeeds(
  accountId: string,
  event: { kind: string; receipt?: string; perfect?: boolean },
): DeedReceipt | null {
  if (event.kind !== "fish" || !event.perfect || !event.receipt) return null;
  return {
    id: `catch:${event.receipt}`,
    players: [{ accountId, add: { "perfect-catches": 1 } }],
  };
}
