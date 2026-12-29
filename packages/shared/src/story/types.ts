/**
 * Story mode's content, as data (docs/story/04-systems.md, section 1): a
 * chapter is a row, its stages are rows, each stage's three star goals and
 * its first-clear reward are fields of the row, and a chapter's star
 * chests are rows. No screen, room or function names a chapter or a stage:
 * they read these.
 *
 * Ids are stable strings ("c1", "c1-t3"). Saved progress and the reward
 * ledgers point at them (arena_story_stages, arena_story_claims), so an id
 * is never renamed or reused, as the raid boss ids never are (CLAUDE.md,
 * "Raid boss ids are the old names").
 *
 * `since` on a chapter, a stage or a reward item is the story content
 * version (releases.ts) of the first app build that can draw it. The
 * server never shows an app a row newer than the app says it knows.
 */
import type { ArcadeId } from "../arcade.js";
import type { ArenaId, CharacterId, MutatorId } from "../index.js";
import type { RaidBossId } from "../raid-roster.js";
import type { SpireEliteMechanic, SpireRole } from "../spire.js";
import type { StoryEscortId } from "./escort.js";
import type { StarGoal } from "./star-goals.js";

/** A chapter's id: "c1" … "c7", "finale". */
export type StoryChapterId = string;
/** A stage's id: "<chapter>-<slot>", such as "c1-t3" or "c1-s2". */
export type StoryStageId = string;

/** The bot levels a story fight uses (the game's own: apps/server/src/bot.ts). */
export type StoryBotLevel = "easy" | "normal" | "hard";

/**
 * What a stage is, which decides the room it runs in (04-systems.md,
 * section 3): a duel, a team fight or a free-for-all in `Arena` with bots,
 * waves and an elite in a Spire room, the Keeper in its raid, and a floor
 * game (below) on the Spire's open floor. A stage's rules (below) change
 * any of them.
 */
export type StoryStageKind =
  "duel" | "teams" | "ffa" | "waves" | "elite" | "keeper" | StoryFloorGameId;

/**
 * A stage that is one game of its own, with nobody to beat: the finale's
 * Octave (octave-game.ts) and First Tussle (first-tussle.ts).
 */
export const STORY_FLOOR_GAMES = ["medley", "first-tussle"] as const;
export type StoryFloorGameId = (typeof STORY_FLOOR_GAMES)[number];
/** The floor game a stage's kind is, if it is one. */
export const floorGameOf = (kind: StoryStageKind) =>
  STORY_FLOOR_GAMES.find((g) => g === kind);

/**
 * Where a stage is fought: one of the game's courts, the Spire's court of a
 * zone, or the Keeper's raid court.
 */
export type StoryPlace =
  { court: ArenaId } | { spireZone: number } | { raid: RaidBossId };

/** A foe who is whichever champion the player picked (an Echo of you). */
export const STORY_YOU = "you";

/**
 * One opponent. A named champion (an Echo of it when `echo`), the player's
 * own (`STORY_YOU`), or an Echo in one of the Spire's roles; on a wave
 * stage, which wave it comes in (0 the first). An elite's captain borrows a
 * raid boss's move; in a team fight, `captain` gives a foe a Spire
 * captain's strength and size with no borrowed move.
 */
export interface StoryFoe {
  champion?: CharacterId | typeof STORY_YOU;
  /**
   * Its role instead of its champion: one of the zone's kin has it, by the
   * room's seed. A court has no zone and takes zone 1's kin, so outside
   * chapter 1 a foe on a court names its champion.
   */
  role?: SpireRole;
  level: StoryBotLevel;
  /** Its level in the stage's Encore, when that isn't the Encore's own. */
  encore?: StoryBotLevel;
  /**
   * Its full health in the stage, times its champion's own (0.4 to 2:
   * STORY_FOE_HEALTH). The stage's Encore keeps the champion's, or takes
   * `encoreHealth`.
   */
  health?: number;
  /** The same in the stage's Encore; `health` never reaches it. */
  encoreHealth?: number;
  echo?: boolean;
  wave?: number;
  borrows?: SpireEliteMechanic;
  captain?: true;
}

/**
 * A rule a stage adds: one of the game's room rules (`MUTATORS`), an
 * arcade event's rule on the stage's court, no ultimates, or a body to
 * keep alive (`escort`: escort.ts, in a wave or elite stage).
 */
export type StoryRule =
  | { kind: "mutator"; id: MutatorId }
  | { kind: "arcade"; event: ArcadeId }
  | { kind: "no-ultimate" }
  | { kind: "escort"; body: StoryEscortId };

/**
 * A reward: coins, XP, Void Shards (to the champion the stage was won
 * with), titles by name (`arena_titles`) and owned items by id
 * (`arena_shop_items`). Each is paid once per account: its claim's ref.
 */
export interface StoryReward {
  coins?: number;
  xp?: number;
  shards?: number;
  titles?: readonly StoryRewardThing[];
  items?: readonly StoryRewardThing[];
}
/** A title or an item a reward gives, and the first app build that draws it. */
export interface StoryRewardThing {
  id: string;
  since: number;
}

export interface StoryStage {
  id: StoryStageId;
  /** The main trail (T1…T8) or a side stage behind a side quest (S1, S2). */
  trail: "main" | "side";
  /** A side stage's place in the stage list: after this trail stage (null on the trail). */
  follows: StoryStageId | null;
  kind: StoryStageKind;
  place: StoryPlace;
  foes: readonly StoryFoe[];
  /** Champions beside the player (the team fights, the Keeper). */
  allies?: readonly CharacterId[];
  /** First to this many rounds: a match's usual number at most (duels, team fights, free-for-alls). */
  rounds?: number;
  rules?: readonly StoryRule[];
  /** The three stars: the first is always to clear it. */
  goals: readonly [StarGoal, StarGoal, StarGoal];
  /** Stages that must be cleared before this one opens. */
  after: readonly StoryStageId[];
  /**
   * The Encore's bot level: the stage again, harder, once its three stars
   * are won. It pays no coins or XP of its own (05-rewards.md). Null: the
   * stage has none (the finale's, which happen once).
   */
  encore: StoryBotLevel | null;
  /** Paid once, at the first clear. */
  firstClear: StoryReward;
  since: number;
}

/** Paid once, when a chapter's stars reach `stars`. */
export interface StoryChest {
  stars: number;
  reward: StoryReward;
}

/**
 * One friendship deed (friendship.ts): clearing `stage`, where `champion`
 * fights beside you or against you, wins its first or second heart. A
 * champion's two rows may sit in two chapters (met in one, a friend by the
 * finale); its third heart needs no row.
 */
export interface StoryFriendRow {
  champion: CharacterId;
  deed: 1 | 2;
  stage: StoryStageId;
}

export interface StoryChapter {
  id: StoryChapterId;
  /** Its place in the story's order (1 = the first chapter). */
  order: number;
  /** The element whose note it is ("Earth" …), as the champions name it. */
  element: string;
  /** Its Keeper, a raid boss by its id; none for the finale. */
  keeper: RaidBossId | null;
  /** The two champions who lead it. */
  leads: readonly CharacterId[];
  /** The chapter that must be cleared (its Keeper beaten) before this opens. */
  after: StoryChapterId | null;
  /** The stage whose clear finishes the chapter (its Keeper, or the finale's last). */
  finale: StoryStageId;
  stages: readonly StoryStage[];
  chests: readonly StoryChest[];
  /** The friendship deeds this chapter's stages hold. */
  friends: readonly StoryFriendRow[];
  since: number;
}

/** Every chapter the game knows, in order. Functions take one, so tests pass their own. */
export type StoryCatalog = readonly StoryChapter[];
