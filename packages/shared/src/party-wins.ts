/**
 * Winning with a friend: what counts as having taken part in the win.
 * The game server measures it (apps/server/src/party-wins.ts) and the
 * database pays; the client only shows it.
 */
import type { RaidBossId } from "./raid.js";

export const PARTY_WIN = {
  /**
   * The part of a fair share of the party's damage a raider deals by their
   * own hand: a fifth, so 10% of it in a pair and 5% in a party of four.
   * Human-like bots who play deal at least 0.46 of a fair share, and a
   * raider who stands idle none (scripts/balance/raid-work.ts, 22 Dec 2026).
   */
  fairShare: 0.2,
  /**
   * Or this many helps instead: revives, and lanterns, braziers and runes
   * lit. An idle raider made at most 2, by a friend falling beside them.
   */
  helps: 3,
} as const;

/**
 * The bosses whose chores are always the raider's own doing (Inkpurr's
 * lanterns, Lumiwick's braziers, Snoozaku's runes). The others' can come to
 * someone who stands still: a boss charging at them into a pillar, a light
 * passing through them, a partner of the other sign running up.
 */
const CHORES_BY_HAND: ReadonlySet<RaidBossId> = new Set<RaidBossId>([
  "gloomshade",
  "emberwing",
  "somnara",
]);

/** What a raider did in one fight by their own hand (no stand-in's). */
export interface RaiderWork {
  damage: number;
  revives: number;
  /** The boss's own chores (RaidContribution.pillars). */
  pillars: number;
}

/** The helps that count: revives, and chores nobody does by standing still. */
export const helpsOf = (work: RaiderWork, boss: RaidBossId) =>
  work.revives + (CHORES_BY_HAND.has(boss) ? work.pillars : 0);

/**
 * Whether a raider took part in the win: by damage, or by helping.
 * `party.damage` is everyone's, stand-ins included.
 */
export const tookPart = (
  own: RaiderWork,
  party: { damage: number; size: number; boss: RaidBossId },
) =>
  (own.damage > 0 &&
    own.damage * party.size >= party.damage * PARTY_WIN.fairShare) ||
  helpsOf(own, party.boss) >= PARTY_WIN.helps;
