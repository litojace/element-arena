import type { CosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import { PLAZA_FISH_TITLES } from "../../packages/shared/src/plaza-fish-titles";
import { SPIRE_REWARDS } from "../../packages/shared/src/spire";
import { titleTier } from "../../packages/shared/src/title-tier";

/**
 * The proposed ladders (docs/rankings-2-0.md): named ranks a player reaches
 * by their own count, whoever else plays. Ranks whose deed already gives a
 * title keep that title's name and tier, read from the game's own data.
 */
export type LadderId =
  "week" | "collector" | "raids" | "spire" | "fishing" | "friends" | "kindness";
export interface LadderRank {
  /** Its English name (words.ts has the new ones in every language). */
  name: string;
  at: number;
  tier: CosmeticTier;
  /** The game grants it already, as a title or something to wear. */
  today?: "title" | "look";
  /** A new title this proposal asks for. */
  title?: boolean;
}

const spire = SPIRE_REWARDS.filter((r) => r.kind === "title").map(
  (r): LadderRank => ({
    name: r.item,
    at: r.floor,
    tier: titleTier(r.item),
    today: "title",
  }),
);
const fishing = PLAZA_FISH_TITLES.flatMap((t): LadderRank[] =>
  t.goal.kind === "kinds"
    ? [{ name: t.name, at: t.goal.n, tier: t.tier, today: "title" }]
    : // The whole book is a list of every fish, not a number of kinds.
      t.id === "whole-book" && t.goal.kind === "all"
      ? [{ name: t.name, at: t.goal.fish.length, tier: t.tier, today: "title" }]
      : [],
);

export const LADDERS: Record<LadderId, readonly LadderRank[]> = {
  // Stars of one week, Monday to Sunday in Pacific time; 25 is the most.
  week: [
    { name: "Warm-Up", at: 5, tier: "common" },
    { name: "Good Week", at: 10, tier: "rare" },
    { name: "Big Week", at: 17, tier: "epic" },
    { name: "Perfect Week", at: 25, tier: "legendary" },
  ],
  // The Achievements tab's five milestones, name for name.
  collector: [
    { name: "Shelf Starter", at: 10, tier: "common", today: "title" },
    { name: "Medal Magnet", at: 25, tier: "rare", today: "title" },
    { name: "Overachiever", at: 45, tier: "epic", today: "title" },
    { name: "Main Character", at: 70, tier: "legendary", today: "title" },
    { name: "Nothing Left to Prove", at: 90, tier: "mythic", today: "title" },
  ],
  // Three stars a boss (won, nobody down, in time), solo and in a party: 42.
  raids: [
    { name: "Doorbell Ringer", at: 4, tier: "common" },
    { name: "Boss Botherer", at: 12, tier: "rare" },
    { name: "Boss Headache", at: 24, tier: "epic", title: true },
    { name: "Boss Nightmare", at: 42, tier: "legendary", title: true },
  ],
  spire,
  fishing,
  // Days won with a friend: party-wins.ts gives all four today.
  friends: [
    { name: "Better Together", at: 1, tier: "rare", today: "title" },
    { name: "Besties", at: 7, tier: "epic", today: "look" },
    { name: "High Five", at: 15, tier: "epic", today: "look" },
    { name: "Inseparable", at: 30, tier: "legendary", today: "title" },
  ],
  // Different people who honored you.
  kindness: [
    { name: "Good Egg", at: 3, tier: "common" },
    { name: "Ray of Sunshine", at: 8, tier: "rare", title: true },
    { name: "Everybody's Favorite", at: 20, tier: "epic", title: true },
  ],
};
/** A board that compares everybody opens with this many players on it. */
export const EVERYONE_OPENS_AT = 10;

export const rankAt = (id: LadderId, n: number) =>
  LADDERS[id].filter((r) => n >= r.at).at(-1);
export const rankAfter = (id: LadderId, n: number) =>
  LADDERS[id].find((r) => n < r.at);
