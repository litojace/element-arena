/**
 * A story Keeper stage (docs/story/04-systems.md, section 3a): the
 * Keeper's own raid room with the story's party rule and its phase.
 *
 * - People, not bodies: the boss is tuned for one person (an Encore: two,
 *   and no self-revive), whoever sits beside them; the allies count for no
 *   party size, pressure or self-revive (RaidArena.partyRule).
 * - The boss's health × STORY_KEEPER.health (its Encore: encoreHealth).
 * - No rites.
 * - The Keeper's story phase, from its table here (a Keeper without one
 *   isn't built yet), and its allies' story hint.
 *
 * The ally rule's other half (picked a third as often, half damage, the
 * dizzy spell) is every story room's (story-arena.ts, story-run.ts).
 */
import type { RaidBossId } from "../../../../packages/shared/src/raid-roster.js";
import { STORY_KEEPER } from "../../../../packages/shared/src/story/allies.js";
import type { StoryRoomPlan } from "../../../../packages/shared/src/story/room-plan.js";
import { RAID_ROOMS } from "../raid-bosses.js";
import type { RaidArena } from "../raid.js";
import {
  cragmuffAllies,
  cragmuffCues,
  holdTheMountain,
} from "../raid-story-cragmuff.js";
import type {
  RaidStoryCues,
  RaidStoryHint,
  RaidStoryPhase,
} from "../raid-story.js";
import { storyRoom } from "./story-arena.js";
import type { StoryRun } from "./story-run.js";

/** Each Keeper's story phase and its allies' hint, by its raid boss id. */
const KEEPER_PHASES: Partial<
  Record<
    RaidBossId,
    (playerId: string, allies: readonly string[]) => RaidStoryPhase
  >
> = {
  grumblecrag: holdTheMountain,
};
const KEEPER_HINTS: Partial<
  Record<
    RaidBossId,
    (playerId: string, allies: readonly string[]) => RaidStoryHint
  >
> = {
  grumblecrag: cragmuffAllies,
};
/** Each Keeper's story cues before its phase (raid-story.ts, RaidStoryCues). */
const KEEPER_CUES: Partial<
  Record<
    RaidBossId,
    (playerId: string, allies: readonly string[]) => RaidStoryCues
  >
> = {
  grumblecrag: cragmuffCues,
};

/** Whether a Keeper stage can be played yet: its Keeper has its phase. */
export const keeperBuilt = (plan: StoryRoomPlan) =>
  !!plan.boss && !!KEEPER_PHASES[plan.boss];

const rooms = new Map<RaidBossId, ReturnType<typeof keeperClass>>();
const keeperClass = (boss: RaidBossId) => storyRoom(RAID_ROOMS[boss]);
/** The story room class over a Keeper's raid (one per Keeper, made once). */
export function storyKeeperRoom(boss: RaidBossId) {
  let room = rooms.get(boss);
  if (!room) rooms.set(boss, (room = keeperClass(boss)));
  return room;
}

/** The party rule and the phase, once the stage's allies are seated. */
export function keeperRules(arena: RaidArena, run: StoryRun) {
  const { plan, playerId } = run.start;
  arena.partyRule = {
    people: plan.encore ? STORY_KEEPER.encorePeople : 1,
    selfRevive: !plan.encore,
    health: plan.encore ? STORY_KEEPER.encoreHealth : STORY_KEEPER.health,
    rites: false,
    companions: run.allyIds,
  };
  arena.storyPhase = plan.boss
    ? KEEPER_PHASES[plan.boss]?.(playerId, run.allyIds)
    : undefined;
  arena.storyHint = plan.boss
    ? KEEPER_HINTS[plan.boss]?.(playerId, run.allyIds)
    : undefined;
  arena.storyCues = plan.boss
    ? KEEPER_CUES[plan.boss]?.(playerId, run.allyIds)
    : undefined;
}
