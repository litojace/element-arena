// Getting started's boss step: the nearest way to Cragmuff, and the level it
// waits for (apps/client/src/raid-doors/first-boss.ts).
import { beforeEach, describe, expect, it, vi } from "vitest";

const now = vi.hoisted(() => ({
  level: 1,
  bosses: [] as string[] | undefined,
  /** The story is shown to them, with Cragmuff's stage in it. */
  story: true,
  /** Beaten in its raid, and as a Keeper in the story. */
  clears: {} as Record<string, number>,
  keepers: [] as string[],
  went: [] as string[],
}));
vi.mock("../../apps/client/src/app/app-state", () => ({
  accountsUI: {
    get openBosses() {
      return now.bosses;
    },
    get raidClears() {
      return now.clears;
    },
    get storyBosses() {
      return now.keepers;
    },
    showRaids: (boss: string) => now.went.push(`raid:${boss}`),
  },
}));
vi.mock("../../apps/client/src/lobby/hub", () => ({
  levelNow: () => now.level,
}));
vi.mock("../../apps/client/src/lobby/menu", () => ({
  openStoryFromLobby: (stage: string) => now.went.push(`story:${stage}`),
}));
vi.mock("../../apps/client/src/story/my-story", () => ({
  myStory: () => ({ chapters: [{ stages: [{ id: KEEPER }] }] }),
}));
vi.mock("../../apps/client/src/story/world/story-entry", () => ({
  storyShown: () => now.story,
  storyLockedAt: (level: number) => level < STORY,
}));
import { FEATURE_UNLOCKS } from "../../apps/client/src/feature-unlocks";
import {
  firstBossBeaten,
  firstBossLock,
  goToFirstBoss,
} from "../../apps/client/src/raid-doors/first-boss";
import { RAIDS_OPEN_LEVEL } from "../../packages/shared/src/raid-doors";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { keeperStageOf } from "../../packages/shared/src/story/keeper-stages";

const KEEPER = keeperStageOf(RAID_BOSS_ORDER[0])!;
const STORY = FEATURE_UNLOCKS.find((u) => u.id === "story")!.level;

beforeEach(() =>
  Object.assign(now, {
    level: 1,
    bosses: [],
    story: true,
    clears: {},
    keepers: [],
    went: [],
  }),
);

describe("the boss step", () => {
  it("waits for the story's level, when that comes first", () => {
    expect(STORY).toBeLessThan(RAIDS_OPEN_LEVEL);
    expect(firstBossLock()).toBe(STORY);
  });
  it("leads to the boss's stage once the story is open", () => {
    now.level = STORY;
    expect(firstBossLock()).toBeUndefined();
    goToFirstBoss();
    expect(now.went).toEqual([`story:${KEEPER}`]);
  });
  it("without the story, waits for the raids' level", () => {
    now.story = false;
    expect(firstBossLock()).toBe(RAIDS_OPEN_LEVEL);
  });
  it("leads to its raid once that is open", () => {
    now.bosses = [RAID_BOSS_ORDER[0]];
    expect(firstBossLock()).toBeUndefined();
    goToFirstBoss();
    expect(now.went).toEqual([`raid:${RAID_BOSS_ORDER[0]}`]);
  });
  it("is done once the boss is beaten, in the story or in its raid", () => {
    expect(firstBossBeaten()).toBe(false);
    now.keepers = [RAID_BOSS_ORDER[0]];
    expect(firstBossBeaten()).toBe(true);
    now.keepers = [];
    now.clears = { [RAID_BOSS_ORDER[0]]: 1 };
    expect(firstBossBeaten()).toBe(true);
  });
});
