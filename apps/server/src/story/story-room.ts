/**
 * The one factory for a story stage's room (docs/story/04-systems.md,
 * section 3): it reads the stage's plan (packages/shared/src/story/
 * room-plan.ts) and builds the room the game already has for it, then
 * seats the stage's allies beside the player and its foes against them,
 * as bots. Nothing here names a stage: the row decides.
 *
 * Built so far: duels, team fights and free-for-alls, an arcade rule on
 * the stage's court, wave and elite stages (a Spire room playing the
 * stage as its one floor, with someone to keep alive or not:
 * story-spire.ts), a Keeper whose story phase is built (story-keeper.ts),
 * and a floor game (floor/).
 */
import { BotBrain, botTitle } from "../bot.js";
import type {
  StoryRoomFoe,
  StoryRoomPlan,
} from "../../../../packages/shared/src/story/room-plan.js";
import { STORY_ALLY_TITLE } from "../../../../packages/shared/src/story/names.js";
import { storySpireFloor } from "../../../../packages/shared/src/story/spire-floor.js";
import { StoryArcadeArena, StoryArena } from "./story-arena.js";
import { storySpireRoom } from "./story-spire.js";
import { FloorRoom } from "./floor/floor-room.js";
import { RaidArena } from "../raid.js";
import { isSpireArena } from "../spire.js";
import { keeperBuilt, keeperRules, storyKeeperRoom } from "./story-keeper.js";
import { StoryRun, storyFighterName, type StoryRunStart } from "./story-run.js";

/** Whether this server can build the room a plan names yet. */
export const storyRoomBuilt = (plan: StoryRoomPlan) =>
  plan.room !== "raid" || keeperBuilt(plan);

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
  if (plan.room === "spire") {
    const zone = plan.spireZone ?? 1;
    const arena = new (storySpireRoom(zone))(code);
    const { floor, def } = storySpireFloor(plan);
    arena.playOwnFloor(floor, def);
    arena.mutators = new Set(plan.mutators);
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
      captain,
      health,
    }: Pick<StoryRoomFoe, "champion" | "level" | "echo" | "captain" | "health">,
  ) => {
    const id = `story-${kind}-${index}-${arena.code}`;
    const bot = arena.add(id, storyFighterName(champion, echo), champion);
    Object.assign(bot, {
      title: kind === "ally" ? STORY_ALLY_TITLE : botTitle(level),
      ready: true,
      locked: true,
      ...(echo ? { echo: true } : {}),
      // Drawn as a Spire captain; its strength is the room's (story-arena.ts).
      ...(captain ? { elite: true } : {}),
      ...(arena.mode === "teams" ? { team: kind === "ally" ? 0 : 1 } : {}),
    });
    if (health !== undefined) arena.ownHealth(bot, health);
    const dice =
      (seed + (kind === "ally" ? 0x51ed : 0x9e37) + index * 7919) >>> 0;
    arena.bots.set(id, new BotBrain(id, level, dice));
    return id;
  };
  // A floor game seats its own cast (floor/).
  if (plan.room === "floor") return run;
  plan.allies.forEach((a, i) =>
    run.allyIds.push(seat("ally", i, { ...a, echo: false })),
  );
  if (isSpireArena(arena)) {
    // It brings its own Echoes, wave by wave, for one person: allies are
    // company, never a bigger party (tougher Echoes, a shared revive).
    if (run.allyIds.length)
      arena.partyRule = {
        people: 1,
        selfRevive: true,
        health: 1,
        rites: false,
        rolls: plan.rolls,
        companions: run.allyIds,
      };
    return run;
  }
  plan.foes.forEach((f, i) => {
    const id = seat("foe", i, f);
    run.foeIds.add(id);
    if (f.captain) run.captainIds.push(id);
  });
  // A Keeper: the party rule and its phase, now the allies have seats.
  if (arena instanceof RaidArena) keeperRules(arena, run);
  return run;
}
