import type { CosmeticTier } from "./cosmetic-tier.js";
import { PLAZA_FISH, type PlazaFish } from "./plaza-fish.js";

/**
 * The Fish book's titles: milestones and feats at the pond (owner, 26 Dec
 * 2026). The database checks each catch against its own copy of this table
 * (arena_fish_titles, migration 20261226120000_plaza_fish_prizes.sql, kept
 * equal by tests/integration/plaza-fish-titles.test.ts) and grants a title
 * by its name, so a name is used once in the whole game
 * (tests/unit/title-tier.test.ts). Tiers follow title-tier.ts: time and
 * luck earn these, so none is Mythical.
 */
export type PlazaFishGoal =
  /** This many kinds in the book. */
  | { kind: "kinds"; n: number }
  /** Every fish of a list. */
  | { kind: "all"; fish: readonly string[] }
  /** Any one fish of a list. */
  | { kind: "one"; fish: readonly string[] }
  /** This many catches that counted, ever. */
  | { kind: "catches"; n: number }
  /** A fish landed without the line ever leaving the green
   * (plaza-fight.ts, `perfect`). */
  | { kind: "perfect" };
export interface PlazaFishTitle {
  /** For its words: `plaza.fish.goal.<id>`. */
  id: string;
  name: string;
  /** What the database says earns it. */
  description: string;
  color: string;
  tier: CosmeticTier;
  goal: PlazaFishGoal;
}

const ids = (of: (f: PlazaFish) => boolean) =>
  PLAZA_FISH.filter(of).map((f) => f.id);
/** The first pond's 22 fish: all the book there was until 26 Dec 2026, and
 * still all of it in apps 1.0, 1.1 and 1.2. */
const FIRST_POND = ids((f) => !f.since);

/** The first book's title. It stays what it was, its 22 fish: nobody loses
 * it, and nobody close to it is pushed back by the second batch. */
export const PLAZA_FISH_TITLE = {
  name: "Master Angler",
  description: "Catch all 22 fish of the Plaza pond's first Fish book.",
  color: "#5fb3ff",
} as const;

export const PLAZA_FISH_TITLES: readonly PlazaFishTitle[] = [
  {
    id: "first",
    name: "First Nibble",
    description: "Catch your first fish at the Plaza's pond.",
    color: "#9fd8c4",
    tier: "common",
    goal: { kind: "kinds", n: 1 },
  },
  {
    id: "ten",
    name: "Pond Pal",
    description: "Catch 10 kinds of fish at the Plaza's pond.",
    color: "#8fd07a",
    tier: "common",
    goal: { kind: "kinds", n: 10 },
  },
  {
    id: "perfect",
    name: "Steady Paws",
    description: "Land a fish without the line ever leaving the green.",
    color: "#7fe0a0",
    tier: "rare",
    goal: { kind: "perfect" },
  },
  {
    id: "hundred",
    name: "Hooked",
    description: "Catch 100 fish at the Plaza's pond.",
    color: "#ff9a6a",
    tier: "rare",
    goal: { kind: "catches", n: 100 },
  },
  {
    id: "legend",
    name: "Big Fish Energy",
    description: "Catch a Legendary fish at the Plaza's pond.",
    color: "#ffc94a",
    tier: "rare",
    goal: { kind: "one", fish: ids((f) => f.rarity === "legendary") },
  },
  {
    id: "twenty-five",
    name: "Fish Whisperer",
    description: "Catch 25 kinds of fish at the Plaza's pond.",
    color: "#6fc8f0",
    tier: "rare",
    goal: { kind: "kinds", n: 25 },
  },
  {
    id: "night",
    name: "Night Shift",
    description: "Catch every fish that only bites at night.",
    color: "#a99bff",
    tier: "epic",
    goal: { kind: "all", fish: ids((f) => f.time === "night") },
  },
  {
    id: "rares",
    name: "Rare Breed",
    description: "Catch every Rare fish at the Plaza's pond.",
    color: "#6fa8ff",
    tier: "epic",
    goal: { kind: "all", fish: ids((f) => f.rarity === "rare") },
  },
  {
    id: "five-hundred",
    name: "Gone Fishing",
    description: "Catch 500 fish at the Plaza's pond.",
    color: "#5fd0c0",
    tier: "epic",
    goal: { kind: "catches", n: 500 },
  },
  {
    id: "first-pond",
    ...PLAZA_FISH_TITLE,
    tier: "legendary",
    goal: { kind: "all", fish: FIRST_POND },
  },
  {
    id: "thousand",
    name: "Old Salt",
    description: "Catch 1,000 fish at the Plaza's pond.",
    color: "#ffb870",
    tier: "legendary",
    goal: { kind: "catches", n: 1000 },
  },
  {
    id: "whole-book",
    name: "Legend of the Pond",
    description: "Catch all 52 fish in the Plaza pond's Fish book.",
    color: "#ffd95a",
    tier: "legendary",
    goal: { kind: "all", fish: ids(() => true) },
  },
];

/** How far a player is toward a goal: `n` of `max`. Their Fish book holds
 * all of it but a perfect fight, which only the held title tells. */
export function plazaFishGoalProgress(
  goal: PlazaFishGoal,
  book: Readonly<Record<string, number>>,
  held = false,
): { n: number; max: number } {
  const has = (id: string) => book[id] !== undefined;
  const of = (n: number, max: number) => ({
    n: held ? max : Math.min(n, max),
    max,
  });
  switch (goal.kind) {
    case "kinds":
      return of(Object.keys(book).length, goal.n);
    case "all":
      return of(goal.fish.filter(has).length, goal.fish.length);
    case "one":
      return of(goal.fish.some(has) ? 1 : 0, 1);
    case "catches":
      return of(
        Object.values(book).reduce((s, n) => s + n, 0),
        goal.n,
      );
    case "perfect":
      return of(0, 1);
  }
}
