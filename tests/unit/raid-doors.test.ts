import { KEEPER_NOTES } from "../../packages/shared/src/keeper-notes";
import { describe, expect, it } from "vitest";
import {
  openRaids,
  raidDoorFactsSchema,
  raidOpen,
  raidsDoorOf,
  RAIDS_OPEN_LEVEL,
  type RaidDoorFacts,
} from "../../packages/shared/src/raid-doors";
import {
  RAID_BOSS_ORDER,
  type RaidBossId,
} from "../../packages/shared/src/raid-roster";
import {
  keeperStageOf,
  keeperStages,
} from "../../packages/shared/src/story/keeper-stages";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { bossOpen, doorLine } from "../../apps/client/src/raid-doors/doors";
import { bossesDue } from "../../apps/client/src/raid-doors/news";

// How a raid boss opens in 2.0: by the story or by the raids
// (packages/shared/src/raid-doors.ts).
const facts = (o: Partial<RaidDoorFacts> = {}): RaidDoorFacts => ({
  level: 1,
  clears: {},
  story: [],
  kept: [],
  ...o,
});
const [first, second, third, fourth] = RAID_BOSS_ORDER;

describe("the two doors", () => {
  it("nothing is open to a new player", () => {
    expect(openRaids(facts())).toEqual([]);
    expect(openRaids(facts({ level: RAIDS_OPEN_LEVEL - 1 }))).toEqual([]);
  });
  it("by the story: each Keeper beaten opens its own boss, at any level", () => {
    for (const boss of RAID_BOSS_ORDER)
      expect(openRaids(facts({ story: [boss] }))).toEqual([boss]);
  });
  it("by the raids: level 6, then each raid cleared opens the next", () => {
    expect(openRaids(facts({ level: RAIDS_OPEN_LEVEL }))).toEqual([first]);
    const clears: Partial<Record<RaidBossId, number>> = {};
    RAID_BOSS_ORDER.forEach((boss, i) => {
      clears[boss] = 1;
      expect(openRaids(facts({ level: 6, clears }))).toEqual(
        RAID_BOSS_ORDER.slice(0, i + 2),
      );
    });
  });
  it("by both: a story win is not a raid clear and opens no boss after it", () => {
    expect(
      openRaids(facts({ level: 6, story: [third], clears: { [first]: 1 } })),
    ).toEqual([first, second, third]);
    expect(raidOpen(fourth, facts({ story: [third] }))).toBe(false);
  });
  it("a boss cleared in a friend's room stays open, and opens the next", () => {
    expect(openRaids(facts({ clears: { [third]: 1 } }))).toEqual([
      third,
      fourth,
    ]);
  });
  it("whoever had bosses open before keeps them", () => {
    expect(openRaids(facts({ level: 2, kept: [first] }))).toEqual([first]);
    expect(openRaids(facts({ level: 3, kept: RAID_BOSS_ORDER }))).toEqual(
      RAID_BOSS_ORDER,
    );
  });
  it("names what is left at each door", () => {
    expect(raidsDoorOf(first)).toEqual({
      kind: "level",
      level: RAIDS_OPEN_LEVEL,
    });
    RAID_BOSS_ORDER.slice(1).forEach((boss, i) =>
      expect(raidsDoorOf(boss)).toEqual({
        kind: "raid",
        boss: RAID_BOSS_ORDER[i],
      }),
    );
  });
  it("reads the facts strictly: an unknown boss or a missing field is refused", () => {
    expect(raidDoorFactsSchema.parse(facts())).toEqual(facts());
    for (const bad of [
      { ...facts(), story: ["nobody"] },
      { ...facts(), level: 0 },
      { level: 3, clears: {}, story: [] },
    ])
      expect(raidDoorFactsSchema.safeParse(bad).success).toBe(false);
  });
});

describe("the story's stage for each boss", () => {
  it("is its chapter's last stage, fought against that boss", () => {
    expect(
      keeperStages()
        .map((k) => k.boss)
        .sort(),
    ).toEqual([...RAID_BOSS_ORDER].sort());
    for (const { boss, stage } of keeperStages()) {
      const chapter = STORY_CHAPTERS.find((c) => c.keeper === boss)!;
      expect(chapter.stages.find((s) => s.id === stage)?.place).toMatchObject({
        raid: boss,
      });
      expect(keeperStageOf(boss)).toBe(stage);
    }
  });
});

describe("what the app says", () => {
  const story = { stage: keeperStageOf(first)!, open: true };
  it("shows nothing locked before the server has said what is open", () => {
    expect(bossOpen(null, second)).toBe(true);
    expect(bossOpen({}, second)).toBe(true);
    expect(bossOpen({ doors: facts() }, second)).toBe(false);
  });
  it("says both doors, or the raids' alone without the story", () => {
    expect(doorLine(first, story)).toBe(
      "Beat Cragmuff in the story, or reach Lv 6",
    );
    expect(doorLine(second, story)).toBe(
      "Beat Crabalot in the story, or clear Cragmuff's raid",
    );
    for (const boss of RAID_BOSS_ORDER)
      expect(doorLine(boss, undefined)).not.toMatch(/story/i);
    expect(doorLine(first, undefined)).toBe("Reach Lv 6 to open");
  });
  it("tells of each boss once, and of none it had on the first look", () => {
    expect(bossesDue(null, [first, second])).toEqual({
      show: [],
      told: [first, second],
    });
    expect(bossesDue([first], [first, third])).toEqual({
      show: [third],
      told: [first, third],
    });
    // Told stays told, whatever an answer leaves out.
    expect(bossesDue([first, third], [first])).toEqual({
      show: [],
      told: [first, third],
    });
  });
});

describe("the story's other list of Keepers", () => {
  it("names the same boss for each chapter (keeper-notes.ts)", () => {
    const stageOf = new Map(STORY_CHAPTERS.map((c) => [c.id, c.finale]));
    expect(
      KEEPER_NOTES.flatMap(({ keeper, chapter }) =>
        keeper ? [{ boss: keeper, stage: stageOf.get(chapter) }] : [],
      ),
    ).toEqual(keeperStages());
  });
});
