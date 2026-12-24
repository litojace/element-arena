/**
 * What a raid room offers a story Keeper stage (docs/story/04-systems.md,
 * section 3a), shared by every Keeper: the party rule its caller sets, and
 * the "holding" state of a story phase. Once the boss's health reaches the
 * phase's line, the boss holds: it can't be hit (RaidArena.damageLimit),
 * attacks nothing on its own (the room chooses no attacks), the time limit
 * is off, and the phase alone ends the fight, as each Keeper's phase module
 * writes it (story/keepers/cragmuff.ts; one that can be lost,
 * story/keepers/phase-goes.ts).
 */
import type { Fighter, Input } from "../../../packages/shared/src/index.js";
import type {
  RaidAttack,
  RaidWarning,
} from "../../../packages/shared/src/raid.js";
import type { RaidArena } from "./raid.js";

/** A raid tuned for its people, with company beside them. */
export interface RaidPartyRule {
  /** The party size the boss's health, rhythm and self-revive read. */
  people: number;
  /** The self-revive of a party of one (off in an Encore). */
  selfRevive: boolean;
  /** The boss's health × this (the story's shorter fight). */
  health: number;
  /** Every hit from the boss × this, the story phase's too (1 when left out). */
  damage?: number;
  /** Rites offered at the start (a story stage has none). */
  rites: boolean;
  /** The run rolls its trait and a Gilded boss (a Keeper on the trail: neither). */
  rolls: boolean;
  /** Raiders who are company: never party, pressure or self-revive. */
  companions: readonly string[];
}

/** What a phase may do in its room: the room's own moves, bound to it. */
export interface RaidStoryContext {
  arena: RaidArena;
  boss: Fighter | undefined;
  /** A warning of the raid's own kinds, landing in `seconds`. */
  warn: (
    kind: RaidAttack,
    x: number,
    y: number,
    radius: number,
    seconds: number,
  ) => RaidWarning;
  /** A hit from the boss (it shows and counts as any boss hit). */
  hit: (p: Fighter, amount: number) => void;
  /**
   * One of the boss's own attacks, on the phase's clock: it winds up, tracks
   * and locks as in the raid. `land` lands it.
   */
  cast: (kind: RaidAttack, target: Fighter) => void;
  /**
   * The boss's attacks under way go on, and those due land, as in the raid.
   * What the raid's world does besides (braziers, mirrors, storm fields)
   * stays still while it holds.
   */
  land: () => void;
  /** Every warning and attack under way is gone. */
  clear: () => void;
  /** The fight ends. */
  finish: (won: boolean) => void;
}

/** A Keeper's story phase. */
export interface RaidStoryPhase {
  /** It starts when the boss's health reaches this share; damage stops there until then. */
  readonly at: number;
  /** Raiders whose health stops at 1 while it holds. */
  readonly keepsUp?: readonly string[];
  begin(ctx: RaidStoryContext): void;
  step(ctx: RaidStoryContext, dt: number): void;
  /** A raider bot's moves in the phase (undefined: as it would move). */
  botInput?(
    ctx: RaidStoryContext,
    bot: Fighter,
    input: Input,
  ): Input | undefined;
  /**
   * While it holds: how ready `by` is to go for `p` (Arena.botTargetWeight),
   * or undefined to leave it to the room.
   */
  targetWeight?(p: Fighter, by?: Fighter): number | undefined;
  /** While it holds: what a hit is worth, `amount` or its own number. */
  hitWorth?(target: Fighter, amount: number, owner: string): number;
}

/**
 * A Keeper's story cues before its phase (03-chapter-1.md, "T8": the first
 * Shared Meteor lands on Terradon, and each raid chapter's first one has a
 * line): who an attack goes after, and what is said when a Shared Meteor
 * forms. Neither is asked once the boss holds.
 */
export interface RaidStoryCues {
  /**
   * The next attack's target, or undefined to pick as the raid does. It
   * may be asked for an attack that is only planned, so it changes nothing.
   */
  target?(
    ctx: RaidStoryContext,
    kind: RaidAttack,
    alive: readonly Fighter[],
  ): Fighter | undefined;
  /** A Shared Meteor has just formed. */
  shared?(ctx: RaidStoryContext, w: RaidWarning): void;
}

/**
 * A Keeper's story hint (04-systems.md, section 3a, "The story hint"): an
 * ally's teamwork move before the phase, or undefined to move as a
 * stand-in does (RaidArena.botInput).
 */
export type RaidStoryHint = (
  ctx: RaidStoryContext,
  bot: Fighter,
  input: Input,
) => Input | undefined;
