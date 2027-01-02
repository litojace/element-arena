import type { CosmeticTier } from "../cosmetic-tier.js";
import { JOURNEY_ITEM_BY_ID } from "../journey.js";
import { PARTY_WIN_REWARDS } from "../party-wins.js";
import { PLAZA_FISH_TITLES } from "../plaza-fish-titles.js";
import { SPIRE_REWARDS } from "../spire.js";
import { titleTier } from "../title-tier.js";
import { KINDNESS_RANKS } from "./kindness.js";

/**
 * The rankings' ladders (docs/rankings-2-0.md): named ranks a player reaches
 * by their own count, whoever else plays. A rank whose deed already gives a
 * title or a thing to wear keeps its name, goal and tier, read from the data
 * that gives it.
 */
export type LadderId = "spire" | "fishing" | "together" | "kindness";
export interface LadderRank {
  /** Its English name: a title's, a reward's, or a new one. */
  name: string;
  at: number;
  tier: CosmeticTier;
  /** What reaching it gives besides its badge. */
  gives: "title" | "item" | null;
  /** The reward's id, when it gives something to wear. */
  item?: string;
}

const spire = SPIRE_REWARDS.filter((r) => r.kind === "title").map(
  (r): LadderRank => ({
    name: r.item,
    at: r.floor,
    tier: titleTier(r.item),
    gives: "title",
  }),
);
/** The titles for a number of kinds, and the whole book at the top. */
const fishing = PLAZA_FISH_TITLES.flatMap((t): LadderRank[] => {
  const at =
    t.goal.kind === "kinds"
      ? t.goal.n
      : t.id === "whole-book" && t.goal.kind === "all"
        ? t.goal.fish.length
        : 0;
  return at ? [{ name: t.name, at, tier: t.tier, gives: "title" }] : [];
});
const together = PARTY_WIN_REWARDS.filter((r) => r.need.of === "days").map(
  (r): LadderRank =>
    r.kind === "title"
      ? { name: r.name, at: r.need.count, tier: r.tier, gives: "title" }
      : {
          name: JOURNEY_ITEM_BY_ID[r.id].name,
          at: r.need.count,
          tier: "epic",
          gives: "item",
          item: r.id,
        },
);

export const LADDERS: Record<LadderId, readonly LadderRank[]> = {
  /** The highest floor ever cleared. */
  spire,
  /** Kinds of fish in the book. */
  fishing,
  /** Different days won beside a friend. */
  together,
  /** Different people who honored the player. */
  kindness: KINDNESS_RANKS.map(({ title, ...r }) => ({
    ...r,
    gives: title ? "title" : null,
  })),
};

/** Where a count stands on a ladder. */
export interface Standing {
  /** The highest rank reached, if any. */
  now: LadderRank | undefined;
  /** The one after it: undefined at the top. */
  next: LadderRank | undefined;
}
export function standingOn(id: LadderId, count: number): Standing {
  const ranks = LADDERS[id];
  return {
    now: ranks.filter((r) => count >= r.at).at(-1),
    next: ranks.find((r) => count < r.at),
  };
}
