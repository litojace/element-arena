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
 * - Crown Hill's bots step into a free circle and hold it (no bot does on
 *   main);
 * - after each tick the run counts what happened (story-run.ts).
 */
import { STORY_ALLY } from "../../../../packages/shared/src/story/allies.js";
import { storySnapshot } from "../../../../packages/shared/src/story/room-plan.js";
import {
  normalize,
  type Ability,
  type Fighter,
  type Input,
} from "../../../../packages/shared/src/index.js";
import { ArcadeArena } from "../arcade.js";
import { Arena } from "../simulation.js";
import { SPIRE_ROOMS } from "../spire.js";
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
    /** Every snapshot names the stage (the client's results and hush mark). */
    override snapshot(remaining = 0) {
      const s = super.snapshot(remaining);
      if (this.story)
        s.story = {
          ...storySnapshot(this.story.start.plan),
          ...this.story.view?.(),
        };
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
      const fromAlly =
        owner !== target.id && this.story.allyIds.includes(owner);
      super.damage(
        target,
        fromAlly ? amount * STORY_ALLY.damage : amount,
        owner,
        ability,
      );
    }
    override botTargetWeight(p: Fighter) {
      return this.story.allyIds.includes(p.id) ? STORY_ALLY.targetWeight : 1;
    }
    override botInput(bot: Fighter, input: Input) {
      const given = super.botInput(bot, input);
      // Crown Hill: a bot steps into the circle while no other side stands
      // in it, and holds it; with someone else in it, it fights as usual.
      if (!this.rule("crown") || this.arcade?.id === "crown-chase")
        return given;
      const h = this.crownZone;
      const within = (p: Fighter, share = 1) =>
        Math.hypot(p.x - h.x, p.y - h.y) < h.radius * share;
      const side = this.teamOf(bot);
      const contested = this.players.some(
        (p) => p.hp > 0 && !p.out && this.teamOf(p) !== side && within(p),
      );
      if (contested) return given;
      const d = normalize(h.x - bot.x, h.y - bot.y);
      const settled = within(bot, 0.6);
      given.dx = settled ? 0 : d.x;
      given.dy = settled ? 0 : d.y;
      return given;
    }
    override tick(dt?: number) {
      super.tick(dt);
      // Only the room's own run counts: a bot's look-ahead plays a copy of
      // the room (bot-lookahead.ts, cloneArena) with a plain copy of it.
      if (this.story instanceof StoryRun) this.story.observe(this);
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

/**
 * A wave or elite stage: the zone's Spire room, its one floor the stage's
 * (story-room.ts, SpireRules.playOwnFloor). One class per zone, made once.
 */
const storySpireRooms = new Map<number, ReturnType<typeof storySpireClass>>();
const storySpireClass = (zone: number) =>
  storyRoom(SPIRE_ROOMS[zone] ?? SPIRE_ROOMS[1]);
export function storySpireRoom(zone: number) {
  let room = storySpireRooms.get(zone);
  if (!room) storySpireRooms.set(zone, (room = storySpireClass(zone)));
  return room;
}

/** The story stage fought in this room, if it is a story room. */
export function storyRunOf(arena: Arena): StoryRun | undefined {
  const story = (arena as { story?: unknown }).story;
  return story instanceof StoryRun ? story : undefined;
}
