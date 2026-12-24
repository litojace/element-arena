/**
 * A story Keeper stage (docs/story/04-systems.md, section 3a): the
 * Keeper's own raid room with the story's party rule and its phase.
 *
 * - People, not bodies: the boss is tuned for one person (an Encore: two,
 *   and no self-revive), whoever sits beside them; the allies count for no
 *   party size, pressure or self-revive (RaidArena.partyRule).
 * - The boss's health × STORY_KEEPER.health (its Encore: encoreHealth), or
 *   the Keeper's own numbers (StoryKeeper.health); in an Encore its hits
 *   may take more too (StoryKeeper.encoreDamage).
 * - No rites; the raid's random trait, and a Gilded boss, in an Encore only.
 * - The Keeper's story phase, its cues and its allies' hint, from its own
 *   file (keepers/keepers.ts; a Keeper without one isn't built yet).
 *
 * The ally rule's other half (picked a third as often, half damage, the
 * dizzy spell) is every story room's (story-arena.ts, story-run.ts).
 */
import type {
  Ability,
  Fighter,
} from "../../../../packages/shared/src/index.js";
import type { RaidBossId } from "../../../../packages/shared/src/raid-roster.js";
import { STORY_KEEPER } from "../../../../packages/shared/src/story/allies.js";
import type { StoryRoomPlan } from "../../../../packages/shared/src/story/room-plan.js";
import { RAID_ROOMS } from "../raid-bosses.js";
import type { RaidArena } from "../raid.js";
import { STORY_KEEPERS } from "./keepers/keepers.js";
import { storyRoom } from "./story-arena.js";
import type { StoryRun } from "./story-run.js";

/** Whether a Keeper stage can be played yet: its Keeper has its story. */
export const keeperBuilt = (plan: StoryRoomPlan) =>
  !!plan.boss && !!STORY_KEEPERS[plan.boss];

const rooms = new Map<RaidBossId, ReturnType<typeof keeperClass>>();
/** A boss's room, as every one of them is: a raid. */
const raidRoom = (boss: RaidBossId) => RAID_ROOMS[boss] as typeof RaidArena;
const keeperClass = (boss: RaidBossId) =>
  class StoryKeeperArena extends storyRoom(raidRoom(boss)) {
    /** The Keeper's phase, while it holds the fight. */
    private get holding() {
      return this.raid.story?.holding ? this.storyPhase : undefined;
    }
    override botTargetWeight(p: Fighter, by?: Fighter) {
      return (
        this.holding?.targetWeight?.(p, by) ?? super.botTargetWeight(p, by)
      );
    }
    override damage(
      target: Fighter,
      amount: number,
      owner: string,
      ability?: Ability,
    ) {
      const worth = this.holding?.hitWorth?.(target, amount, owner) ?? amount;
      super.damage(target, worth, owner, ability);
    }
  };
/** The story room class over a Keeper's raid (one per Keeper, made once). */
export function storyKeeperRoom(boss: RaidBossId) {
  let room = rooms.get(boss);
  if (!room) rooms.set(boss, (room = keeperClass(boss)));
  return room;
}

/** The party rule and the Keeper's story, once the stage's allies are seated. */
export function keeperRules(arena: RaidArena, run: StoryRun) {
  const { plan, playerId } = run.start;
  const keeper = plan.boss && STORY_KEEPERS[plan.boss];
  const health = keeper?.health ?? {
    trail: STORY_KEEPER.health,
    encore: STORY_KEEPER.encoreHealth,
  };
  arena.partyRule = {
    people: plan.encore ? STORY_KEEPER.encorePeople : 1,
    selfRevive: !plan.encore,
    health: plan.encore ? health.encore : health.trail,
    damage: plan.encore ? keeper?.encoreDamage : undefined,
    rites: false,
    rolls: plan.rolls,
    companions: run.allyIds,
  };
  const seats = { playerId, allies: run.allyIds, encore: plan.encore };
  arena.storyPhase = keeper?.phase(seats);
  arena.storyHint = keeper?.hint?.(seats);
  arena.storyCues = keeper?.cues?.(seats);
}
