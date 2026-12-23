/**
 * A Keeper's phase that can be lost (chapters 2–7): it is played in goes.
 * A go that is lost gives an ally's line and the next go starts at once,
 * from the phase's beginning, never the fight's; after enough lost goes the
 * phase eases. What a go is made of, and what wins or loses it, is each
 * Keeper's own module; what every one of them shares is here:
 *
 * - each go starts clean: no warnings left over, everyone on their feet and
 *   out of the walls, its count at 0;
 * - the player's health stops at 1 while it holds (`keepsUp`);
 * - `raid.story` tells the client the goes lost (`tries`), the count
 *   (`done` of `of`: the boss bar shows it) and whether it has eased.
 *
 * Chapter 1's phase can't be lost and is its own (cragmuff.ts).
 */
import type {
  Fighter,
  Input,
} from "../../../../../packages/shared/src/index.js";
import type { StoryLine } from "../../../../../packages/shared/src/story/lines.js";
import type { RaidStoryContext, RaidStoryPhase } from "../../raid-story.js";
import { freeFromWalls, standEveryone } from "./ally-moves.js";
import type { KeeperSeats } from "./keeper.js";

/** Lost goes after which a phase plays its easier setting (every chapter's design). */
export const EASES_AFTER = 3;

/** What a go may do besides what any phase may. */
export interface GoContext extends RaidStoryContext {
  /** Goes lost before this one. */
  readonly lost: number;
  /** This go plays the easier setting. */
  readonly eased: boolean;
  /** How far the go has come, of the phase's `of`. */
  count: (done: number) => void;
  /** The go is lost: an ally's line, then the next one. */
  lose: () => void;
}

/** One go at the phase: made fresh each time, so it keeps its own state. */
export interface PhaseGo {
  step(ctx: GoContext, dt: number): void;
  /** A raider bot's moves in the phase (undefined: as it would move). */
  botInput?(ctx: GoContext, bot: Fighter, input: Input): Input | undefined;
}

export interface PhasePlan extends Pick<
  RaidStoryPhase,
  "targetWeight" | "hitWorth"
> {
  /** It starts when the boss's health reaches this share. */
  at: number;
  /** What the count goes to: pips, runes, or seconds held. */
  of: number;
  /** What is said as the phase begins. */
  opens?: StoryLine;
  /** What an ally says when a go is lost, by go (the last one repeats). */
  again: readonly [StoryLine, ...StoryLine[]];
  /** Lost goes before it eases (EASES_AFTER), or never. */
  easesAfter?: number | "never";
  /** Seconds between a lost go and the next: time to read the line. */
  pause?: number;
  /** Once, as the phase begins, before its first go. */
  begin?(ctx: RaidStoryContext): void;
  /** A new go, from the phase's beginning. */
  go(ctx: GoContext): PhaseGo;
  /** Who the phase's foes go for, and what a hit is worth (RaidStoryPhase). */
  targetWeight?: RaidStoryPhase["targetWeight"];
  hitWorth?: RaidStoryPhase["hitWorth"];
}

/** Whoever is down when a go starts stands up with this share of health. */
const STANDS_AT = 0.5;
const PAUSE = 1;

/** The phase a plan describes, for a stage whose player and allies are these. */
export function phaseInGoes(
  { playerId }: Pick<KeeperSeats, "playerId">,
  plan: PhasePlan,
): RaidStoryPhase {
  const easesAfter = plan.easesAfter ?? EASES_AFTER;
  let lost = 0;
  /** The go being played, with what only it may call; none in a pause. */
  let playing: { go: PhaseGo; own: Omit<GoContext, keyof RaidStoryContext> };
  let nextAt: number | undefined;

  const lose = (ctx: RaidStoryContext) => {
    const { arena } = ctx;
    lost++;
    arena.raid.story!.tries = lost;
    arena.raid.message = plan.again[Math.min(lost, plan.again.length) - 1];
    ctx.clear();
    nextAt = arena.time + (plan.pause ?? PAUSE);
  };
  const start = (ctx: RaidStoryContext) => {
    const state = ctx.arena.raid.story!;
    nextAt = undefined;
    ctx.clear();
    standEveryone(ctx.arena, STANDS_AT);
    const eased = easesAfter !== "never" && lost >= easesAfter;
    state.done = 0;
    if (eased) state.eased = true;
    const own = {
      lost,
      eased,
      // A go that is lost is over: what it still counts is nothing.
      count: (done: number) => {
        if (nextAt === undefined) state.done = Math.min(plan.of, done);
      },
      lose: () => {
        if (nextAt === undefined) lose(ctx);
      },
    };
    playing = { own, go: plan.go({ ...ctx, ...own }) };
  };

  return {
    at: plan.at,
    keepsUp: [playerId],
    targetWeight: plan.targetWeight,
    hitWorth: plan.hitWorth,
    begin(ctx) {
      lost = 0;
      const { raid } = ctx.arena;
      Object.assign(raid.story!, { done: 0, of: plan.of });
      if (plan.opens) raid.message = plan.opens;
      // The fight's closing ring stops with it: only the phase's own hurts.
      raid.closingRadius = undefined;
      plan.begin?.(ctx);
      start(ctx);
    },
    step(ctx, dt) {
      freeFromWalls(ctx.arena);
      if (nextAt !== undefined) {
        if (ctx.arena.time < nextAt) return;
        start(ctx);
      }
      playing.go.step({ ...ctx, ...playing.own }, dt);
    },
    botInput(ctx, bot, input) {
      if (nextAt !== undefined) return undefined;
      return playing.go.botInput?.({ ...ctx, ...playing.own }, bot, input);
    },
  };
}
