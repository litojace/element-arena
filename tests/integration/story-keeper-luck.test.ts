// A raid's luck (its random trait, a Gilded boss now and then) in a story
// Keeper's room: none on the trail, so every try is the same fight under the
// same name; an Encore and an ordinary raid roll it as before.
import { describe, expect, it } from "vitest";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import type { RaidArena } from "../../apps/server/src/raid";
import {
  keeperRules,
  storyKeeperRoom,
} from "../../apps/server/src/story/story-keeper";
import type { StoryRun } from "../../apps/server/src/story/story-run";
import {
  RAID_BOSS_TRAITS,
  type RaidBossId,
} from "../../packages/shared/src/raid";
import {
  RAID_BOSS_ORDER,
  RAID_BOSSES,
} from "../../packages/shared/src/raid-roster";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { storyRoomPlan } from "../../packages/shared/src/story/room-plan";
import { openStage } from "../helpers/story-room";

const keeper = STORY_CHAPTERS[0].stages.find((s) => s.kind === "keeper")!;

/** What `tries` runs of the same room rolled. */
function rolled(open: () => RaidArena, tries = 90) {
  const traits = new Set<string | undefined>();
  let gilded = 0;
  const health = new Set<number>();
  for (let i = 0; i < tries; i++) {
    const { raid } = open();
    traits.add(raid.trait);
    gilded += +raid.gilded;
    health.add(raid.maxHp);
  }
  return { traits, gilded, health };
}

/** A Keeper stage's room on `boss`, as the story's factory makes it. */
function keeperRoom(boss: RaidBossId, encore: boolean) {
  const plan = storyRoomPlan({ ...keeper, place: { raid: boss } }, encore);
  const arena = new (storyKeeperRoom(boss))("ROOM", boss);
  arena.add("me", "Ana", "voltkit");
  keeperRules(arena, {
    start: { plan, playerId: "me" },
    allyIds: [],
  } as unknown as StoryRun);
  arena.start();
  return arena;
}

describe("a Keeper's luck", () => {
  for (const boss of RAID_BOSS_ORDER) {
    const own = new Set(RAID_BOSS_TRAITS[boss]);

    it(`${boss}'s stage has none: the same fight at every try`, () => {
      const { traits, gilded, health } = rolled(() => keeperRoom(boss, false));
      expect(traits).toEqual(new Set([undefined]));
      expect(gilded).toBe(0);
      expect(health.size).toBe(1);
    });

    it(`${boss}'s Encore and its ordinary raid roll it`, () => {
      expect(rolled(() => keeperRoom(boss, true)).traits).toEqual(own);
      const raid = rolled(() => {
        const arena = createRaidArena("RAID", boss);
        arena.add("me", "Ana", "voltkit");
        arena.start();
        return arena;
      }, 400);
      expect(raid.traits).toEqual(own);
      // One run in twenty is Gilded.
      expect(raid.gilded).toBeGreaterThan(0);
    });
  }

  it("the stage opens by the Keeper's plain name, and plays", () => {
    const { arena } = openStage(keeper, {
      atBriefing: (room) =>
        expect((room as RaidArena).raid.message).toBe(
          RAID_BOSSES[(room as RaidArena).raid.boss].name,
        ),
    });
    expect(arena.phase).toBe("playing");
    for (let i = 0; i < 1800; i++) arena.tick();
  });
});
