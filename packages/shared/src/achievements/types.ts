import type { CosmeticTier } from "../cosmetic-tier.js";

/**
 * The achievements of version 2.0 (docs/achievements-2-0.md): the shapes.
 * A card is one goal with one to eight steps ("10, 50, 100 wins" is one
 * card); each step done is one medal, and medals count toward milestones.
 */
export type AchievementSection =
  | "first-steps"
  | "battle"
  | "courts"
  | "champions"
  | "raids"
  | "spire"
  | "story"
  | "plaza"
  | "friends";

/** A part of the game that already grants something for a step, its own way. */
export type GrantedBy =
  | "achievement"
  | "raid"
  | "spire"
  | "rank"
  | "mastery"
  | "cup"
  | "mythic"
  | "story"
  | "pond"
  | "party"
  | "honor"
  | "rival";

/**
 * What a step's deed gives today. It stays granted by the part of the game
 * it comes from, once: the tab only shows it. Coins here are never paid
 * again.
 */
export interface TodaysGrant {
  by: GrantedBy;
  /** Titles, by their English names (title-tier.ts). */
  titles?: readonly string[];
  /** Cosmetics, by id. */
  items?: readonly string[];
  coins?: number;
}

export interface AchievementStep {
  /** How far the card's count has to get. */
  at: number;
  /**
   * The step's name in its ref ("wins:10"), `at` unless given. A claim is
   * stored under it, so a shipped step that later asks for another number
   * keeps its old name here (at 60, key "52"): nobody is paid twice.
   */
  key?: string;
  /** How hard it is, on the game's five steps. */
  tier: CosmeticTier;
  /** New coins, paid once when claimed (0: its deed already pays coins). */
  coins: number;
  today?: TodaysGrant;
  /** What the claim gives besides coins: new things only, never `today`'s. */
  gift?: AchievementGift;
}

/** Things a claim gives: titles by English name, cosmetics by item id. */
export interface AchievementGift {
  titles?: readonly string[];
  items?: readonly string[];
}

export interface AchievementCard {
  id: string;
  section: AchievementSection;
  /**
   * What the server counts: a name of METRICS, or a counter's own name
   * ("raid-wins:gloomshade"). Both lists: docs/achievements-server.md.
   */
  metric: string;
  steps: readonly AchievementStep[];
}

/** A gift for a number of medals: always a new title, and something to wear. */
export interface AchievementMilestone {
  medals: number;
  /** Its name in its ref, as a step's `key`. */
  key?: string;
  tier: CosmeticTier;
  title: string;
  coins: number;
  /** A new cosmetic (drawn in phase 2), by slot and working id. */
  item?: {
    slot: "frame" | "entrance" | "aura" | "victory" | "stickers" | "pet-look";
    id: string;
  };
  /** Cards that have to be finished too, whatever the count says. */
  needs?: readonly string[];
}

/** A gift for finishing every card of a section. */
export interface AchievementSectionGift extends AchievementGift {
  section: AchievementSection;
  tier: CosmeticTier;
  coins: number;
}
