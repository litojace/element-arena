/**
 * The rooms a story stage runs in (docs/story/04-systems.md, section 3):
 * the game's own match room, arcade room and Spire room, each with the
 * stage's run beside it. What a story room changes, and nothing else:
 *
 * - its court is the stage's, every match (`fixedCourt`), with the
 *   court's hazards and walls as in any PvP match;
 * - first to the row's rounds;
 * - no ultimate charge on a "no ultimate" stage (the meter never fills);
 * - the ally rule (allies.ts): an ally deals part of its damage, bots
 *   pick it less, and a dizzy ally stands up (story-run.ts);
 * - its foes hurt the player's side by the plan's share (foe-damage.ts);
 * - a captain's toughness and size (captain.ts);
 * - its bots play the objective (objective-hints.ts; no bot does on main);
 * - after each tick the run counts what happened (story-run.ts).
 */
import { STORY_ALLY } from "../../../../packages/shared/src/story/allies.js";
import {
  storyFoes,
  storySnapshot,
} from "../../../../packages/shared/src/story/room-plan.js";
import { STORY_CAPTAIN } from "../../../../packages/shared/src/story/captain.js";
import { SPIRE_PARTY } from "../../../../packages/shared/src/spire.js";
import {
  RULES,
  type Ability,
  type Fighter,
  type Input,
} from "../../../../packages/shared/src/index.js";
import { ArcadeArena } from "../arcade.js";
import { Arena } from "../simulation.js";
import { objectiveHint } from "./objective-hints.js";
import { StoryRun } from "./story-run.js";

// A mixin's base takes any constructor arguments (TypeScript's rule).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ArenaClass = new (...args: any[]) => Arena;

/** The story stage's changes, on top of a room class. */
export function storyRoom<TBase extends ArenaClass>(Base: TBase) {
  return class StoryRoom extends Base {
    /** The stage being fought here: set by the room's factory before it starts. */
    story!: StoryRun;
    override start() {
      super.start();
      // The stage's bots have read the briefing (a raid's start lists only
      // its boss): the fight waits for the player alone.
      for (const id of this.bots.keys())
        if (!this.instructionsReady.includes(id))
          this.instructionsReady.push(id);
    }
    /**
     * Every snapshot names the stage (the client's results and hush mark)
     * and its length, as a short match's does. Only the snapshot: the room's
     * own `introRounds` stays a new player's, which pays the First Win XP.
     */
    override snapshot(remaining = 0) {
      const s = super.snapshot(remaining);
      if (!this.story) return s;
      const { plan } = this.story.start;
      s.story = {
        ...storySnapshot(plan),
        ...(s.phase === "briefing" ? storyFoes(plan) : {}),
        ...this.story.view?.(),
      };
      if (plan.rounds) s.introRounds = plan.rounds;
      return s;
    }
    override get roundsToWin() {
      return this.story.start.plan.rounds ?? super.roundsToWin;
    }
    override chargeUlt(p: Fighter, amount: number) {
      if (this.story.start.plan.noUltimate) return;
      super.chargeUlt(p, amount);
    }
    override damage(
      target: Fighter,
      amount: number,
      owner: string,
      ability?: Ability,
    ) {
      const { allyIds, captainIds } = this.story;
      let dealt = amount;
      if (owner !== target.id && allyIds.includes(owner))
        dealt *= STORY_ALLY.damage;
      if (captainIds.includes(target.id)) dealt *= STORY_CAPTAIN.takes;
      super.damage(target, dealt, owner, ability);
    }
    /** On the player's side: the player, the allies, whoever they guard. */
    private ours(id: string) {
      const { start, allyIds } = this.story;
      return id === start.playerId || allyIds.includes(id);
    }
    /**
     * A foe's hit on the player's side. The court's own (no owner) and
     * overtime's drain, which ends a round for everybody alike, are whole.
     */
    protected override hitShare(target: Fighter, owner: string) {
      return owner &&
        !this.draining &&
        !this.ours(owner) &&
        (this.ours(target.id) || target.body)
        ? this.story.start.plan.foeDamage
        : 1;
    }
    /** A captain's hit area grows with its size, as in the Spire. */
    override hitRadius(p: Fighter) {
      return p.elite
        ? RULES.radius * SPIRE_PARTY.eliteScale
        : super.hitRadius(p);
    }
    override orbTaken(p: Fighter) {
      super.orbTaken(p);
      this.countFor(p)?.orb();
    }
    override dropGems(p: Fighter, count: number) {
      this.countFor(p)?.gemsLost(Math.min(count, p.gems ?? 0));
      super.dropGems(p, count);
    }
    /**
     * The player's deeds, when `p` is the player. A bot's look-ahead plays
     * a copy of the room whose run is plain data: nothing counts there.
     */
    countFor(p: Fighter) {
      const run = storyRunOf(this);
      return p.id === run?.start.playerId ? run?.deeds : undefined;
    }
    override botTargetWeight(p: Fighter, _by?: Fighter) {
      return this.story.allyIds.includes(p.id) ? STORY_ALLY.targetWeight : 1;
    }
    override botInput(bot: Fighter, input: Input) {
      return objectiveHint(this, bot, super.botInput(bot, input));
    }
    override tick(dt?: number) {
      super.tick(dt);
      // Only the room's own run counts: a bot's look-ahead plays a copy of
      // the room (bot-lookahead.ts, cloneArena) with a plain copy of it.
      storyRunOf(this)?.observe(this);
    }
  };
}

/** A duel, team fight or free-for-all on the stage's own court. */
export class StoryArena extends storyRoom(Arena) {
  override start() {
    this.fixedCourt = this.story.start.plan.court;
    super.start();
  }
}

/** An arcade rule (rockfall, …) on the stage's court, with only the stage's rules. */
export class StoryArcadeArena extends storyRoom(ArcadeArena) {
  override meteorStrike(p: Fighter) {
    const run = this.story;
    if (p.id === run.start.playerId) run.facts.hazardHits++;
    else if (run.foeIds.has(p.id)) run.facts.hazardOnFoes++;
    super.meteorStrike(p);
  }
}

/** The story stage fought in this room, if it is a story room. */
export function storyRunOf(arena: Arena): StoryRun | undefined {
  const story = (arena as { story?: unknown }).story;
  return story instanceof StoryRun ? story : undefined;
}
