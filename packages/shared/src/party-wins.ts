/**
 * Winning with a friend: what counts as having taken part in the win.
 * The game server measures it (apps/server/src/party-wins.ts) and the
 * database pays; the client only shows it.
 */
import type { RaidBossId } from "./raid.js";

export const PARTY_WIN = {
  /** Coins for the first win each Pacific day with a friend. */
  coins: 60,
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

/**
 * What happened to one player's win with their party, so the results can say
 * it plainly (arena_record_party_win decides it), the best first:
 *   paid            their first win with a friend today
 *   already         a win with a friend; today's coins are already theirs
 *   guest           they play as a guest
 *   no-friend       nobody in the party is on their friends list
 *   sat-out         they didn't take part themselves (tookPart)
 *   friend-guest    their friend plays as a guest
 *   friend-sat-out  their friend didn't take part
 */
export const PARTY_WIN_OUTCOMES = [
  "paid",
  "already",
  "guest",
  "no-friend",
  "sat-out",
  "friend-guest",
  "friend-sat-out",
] as const;
export type PartyWinOutcome = (typeof PARTY_WIN_OUTCOMES)[number];

/** The game server's receipt for one win of a party of two or more. */
export type PartyWinReceipt = {
  runId: string;
  /** Everyone in the party with an account. */
  players: { accountId: string; tookPart: boolean }[];
} & ({ kind: "raid"; boss: RaidBossId } | { kind: "spire"; floor: number });

/** One player's part of the answer: what they got and why. */
export interface PartyWinAward {
  outcome: PartyWinOutcome;
  coins: number;
  /** Titles and Looks new with this win. */
  titles: string[];
  items: string[];
}

/**
 * A climb's floors add up to one answer: the coins and prizes of all of
 * them, and the best outcome ("paid" stays when the next floor says
 * "already").
 */
export const addPartyAward = (
  before: PartyWinAward | undefined,
  next: PartyWinAward,
): PartyWinAward =>
  before
    ? {
        outcome:
          PARTY_WIN_OUTCOMES.indexOf(before.outcome) <
          PARTY_WIN_OUTCOMES.indexOf(next.outcome)
            ? before.outcome
            : next.outcome,
        coins: before.coins + next.coins,
        titles: [...before.titles, ...next.titles],
        items: [...before.items, ...next.items],
      }
    : next;

/** A player's progress towards the party rewards (arena_party_progress_of). */
export interface PartyProgress {
  wonToday: boolean;
  /** Different Pacific days with a win beside a friend. */
  days: number;
  /** Raid bosses beaten with a friend. */
  bosses: string[];
  /** The highest Spire floor cleared with a friend. */
  floor: number;
  /** The most friends in one win. */
  friends: number;
}

/** What only winning with friends gives. No power, and never sold. */
export type PartyReward = (
  | {
      kind: "title";
      name: string;
      tier: "rare" | "epic" | "legendary";
      /** What earns it, for the title table (title-tier.ts). */
      goal: string;
    }
  | { kind: "item"; id: string }
) & {
  /** The number of PartyProgress it needs. */
  need: { of: "days" | "bosses" | "floor" | "friends"; count: number };
};
export const PARTY_WIN_REWARDS: readonly PartyReward[] = [
  {
    kind: "title",
    name: "Better Together",
    tier: "rare",
    goal: "Win a raid or a Spire floor with a friend",
    need: { of: "days", count: 1 },
  },
  {
    kind: "title",
    name: "Squad Goals",
    tier: "epic",
    goal: "Win a raid or a Spire floor with two friends or more",
    need: { of: "friends", count: 2 },
  },
  {
    kind: "title",
    name: "Partners in Climb",
    tier: "epic",
    goal: "Clear floor 10 of the Spire with a friend",
    need: { of: "floor", count: 10 },
  },
  {
    kind: "title",
    name: "Dream Team",
    tier: "legendary",
    goal: "Beat all seven raid bosses with a friend",
    need: { of: "bosses", count: 7 },
  },
  { kind: "item", id: "besties-frame", need: { of: "days", count: 7 } },
  { kind: "item", id: "high-five-finale", need: { of: "days", count: 15 } },
  {
    kind: "title",
    name: "Inseparable",
    tier: "legendary",
    goal: "Win with a friend on 30 different days",
    need: { of: "days", count: 30 },
  },
];

/** How far a player is towards one of them, never past what it needs. */
export const partyRewardDone = (r: PartyReward, p: PartyProgress) =>
  Math.min(
    r.need.count,
    r.need.of === "bosses" ? p.bosses.length : p[r.need.of],
  );
