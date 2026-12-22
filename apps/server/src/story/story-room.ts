/**
 * The one factory for a story stage's room (docs/story/04-systems.md,
 * section 3): it reads the stage's plan (packages/shared/src/story/
 * room-plan.ts) and builds the room the game already has for it, then
 * seats the stage's allies beside the player and its foes against them,
 * as bots. Nothing here names a stage: the row decides.
 *
 * Built so far: duels, team fights and free-for-alls, an arcade rule on
 * the stage's court, and wave and elite stages (a Spire room playing the
 * stage as its one floor; with allies, not yet), a Keeper whose story
 * phase is built (story-keeper.ts), and a floor game (floor/).
 */
import { BotBrain, botTitle } from "../bot.js";
import type {
  StoryRoomFoe,
  StoryRoomPlan,
} from "../../../../packages/shared/src/story/room-plan.js";
import { STORY_ALLY_TITLE } from "../../../../packages/shared/src/story/names.js";
import { storySpireFloor } from "../../../../packages/shared/src/story/spire-floor.js";
import { StoryArcadeArena, StoryArena, storySpireRoom } from "./story-arena.js";
import { FloorRoom } from "./floor/floor-room.js";
import { RaidArena } from "../raid.js";
import { keeperBuilt, keeperRules, storyKeeperRoom } from "./story-keeper.js";
import { StoryRun, storyFighterName, type StoryRunStart } from "./story-run.js";

/** Whether this server can build the room a plan names yet. */
export const storyRoomBuilt = (plan: StoryRoomPlan) =>
  plan.room === "raid"
    ? keeperBuilt(plan)
    : !(plan.room === "spire" && plan.allies.length);

/** A story room of any kind built so far. */
export type StoryRoom =
  StoryArena | StoryArcadeArena | StorySpireRoom | StoryKeeperRoom | FloorRoom;
type StorySpireRoom = InstanceType<ReturnType<typeof storySpireRoom>>;
type StoryKeeperRoom = InstanceType<ReturnType<typeof storyKeeperRoom>>;

/**
 * A story stage's room, empty: the caller seats the player (as any room's
 * first seat), then calls `seatStory`. Throws for a room not built yet.
 */
export function createStoryRoom(code: string, plan: StoryRoomPlan): StoryRoom {
  if (plan.room === "match") {
    const arena = new StoryArena(code, plan.mode);
    arena.mutators = new Set(plan.mutators);
    return arena;
  }
  if (plan.room === "arcade" && plan.arcade && plan.court)
    return new StoryArcadeArena(code, plan.arcade, "story", plan.mode, {
      court: plan.court,
      mutators: plan.mutators,
    });
  if (plan.room === "spire" && storyRoomBuilt(plan)) {
    const zone = plan.spireZone ?? 1;
    const arena = new (storySpireRoom(zone))(code);
    const { floor, def } = storySpireFloor(plan);
    arena.playOwnFloor(floor, def);
    return arena;
  }
  if (plan.room === "floor" && plan.game) return new FloorRoom(code, plan.game);
  if (plan.room === "raid" && plan.boss && storyRoomBuilt(plan))
    return new (storyKeeperRoom(plan.boss))(code, plan.boss);
  throw new Error(
    `Story stage ${plan.stageId}: its ${plan.room} room isn't built yet`,
  );
}

/**
 * Seat the stage beside the player already in the room: its run, the
 * allies on the player's side and the foes on the other (one side each in
 * a free-for-all), every one a bot at the plan's level. `seed` drives the
 * bots' dice.
 */
export function seatStory(
  arena: StoryRoom,
  start: StoryRunStart,
  seed: number,
) {
  const { plan } = start;
  const run = new StoryRun(start);
  arena.story = run;
  const me = run.player(arena);
  if (!me)
    throw new Error(`Story stage ${plan.stageId}: the player isn't seated`);
  if (arena.mode === "teams") me.team = 0;
  const seat = (
    kind: "ally" | "foe",
    index: number,
    {
      champion,
      level,
      echo,
    }: Pick<StoryRoomFoe, "champion" | "level" | "echo">,
  ) => {
    const id = `story-${kind}-${index}-${arena.code}`;
    const bot = arena.add(id, storyFighterName(champion, echo), champion);
    Object.assign(bot, {
      title: kind === "ally" ? STORY_ALLY_TITLE : botTitle(level),
      ready: true,
      locked: true,
      ...(echo ? { echo: true } : {}),
      ...(arena.mode === "teams" ? { team: kind === "ally" ? 0 : 1 } : {}),
    });
    const dice =
      (seed + (kind === "ally" ? 0x51ed : 0x9e37) + index * 7919) >>> 0;
    arena.bots.set(id, new BotBrain(id, level, dice));
    return id;
  };
  // A Spire room brings its own Echoes, wave by wave.
  // A floor game seats its own cast (floor/).
  if (plan.room === "spire" || plan.room === "floor") return run;
  plan.allies.forEach((a, i) =>
    run.allyIds.push(seat("ally", i, { ...a, echo: false })),
  );
  plan.foes.forEach((f, i) => run.foeIds.add(seat("foe", i, f)));
  // A Keeper: the party rule and its phase, now the allies have seats.
  if (arena instanceof RaidArena) keeperRules(arena, run);
  return run;
}
