import { describe, expect, it } from "vitest";
import {
  STORY_CHAPTERS,
  storyCatalogProblems,
  storyStage,
} from "../../packages/shared/src/story/catalog";
import { CHAPTER_1 } from "../../packages/shared/src/story/chapters/c1";
import {
  chestRef,
  stageRef,
  storyChapterTotals,
  storyStageReceipt,
} from "../../packages/shared/src/story/rewards";
import {
  STORY_CONTENT,
  knownCatalog,
  storyContentOf,
  storyReleaseProblems,
} from "../../packages/shared/src/story/releases";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import {
  ALL_STARS,
  isWinStars,
  starCount,
  starsOf,
} from "../../packages/shared/src/story/star-goals";
import type {
  StoryCatalog,
  StoryChapter,
} from "../../packages/shared/src/story/types";

// Story mode's content is data (packages/shared/src/story/): every catalog
// is held to the same rules, chapter 1's numbers are 05-rewards.md's, and
// what an app is shown is cut to the content it carries.

/** A second chapter for the tests, a copy of chapter 1 under new ids. */
const chapterLike = (
  base: StoryChapter,
  id: string,
  order: number,
  since: number,
): StoryChapter => ({
  ...base,
  id,
  order,
  after: order === 1 ? null : "c1",
  since,
  finale: base.finale.replace(/^c1-/, `${id}-`),
  stages: base.stages.map((s) => ({
    ...s,
    id: s.id.replace(/^c1-/, `${id}-`),
    after: s.after.map((a) => a.replace(/^c1-/, `${id}-`)),
    follows: s.follows?.replace(/^c1-/, `${id}-`) ?? null,
    since,
  })),
  // Its leads are chapter 1's, friends already.
  friends: [],
});

describe("the catalog", () => {
  it("holds to every rule", () => {
    expect(storyCatalogProblems(STORY_CHAPTERS)).toEqual([]);
  });

  it("pays each reward under its own ref", () => {
    const refs = STORY_CHAPTERS.flatMap((c) => [
      ...c.stages.map((s) => stageRef(s.id)),
      ...c.chests.map((x) => chestRef(c.id, x.stars)),
    ]);
    expect(new Set(refs).size).toBe(refs.length);
    // The database's ref shape (arena_story_pay) and length.
    for (const ref of refs) {
      expect(ref).toMatch(/^(stage|chest):[a-z0-9]+(-[a-z0-9]+)*(:[0-9]+)?$/);
      expect(ref.length).toBeLessThanOrEqual(64);
    }
  });

  it("is no newer than the content this build carries", () => {
    const sinces = STORY_CHAPTERS.flatMap((c) => [
      c.since,
      ...c.stages.map((s) => s.since),
    ]);
    expect(Math.max(...sinces)).toBe(STORY_CONTENT);
  });

  it("finds a stage with its chapter", () => {
    expect(storyStage("c1-t8")?.chapter.id).toBe("c1");
    expect(storyStage("c1-t9")).toBeUndefined();
  });

  it("names what is wrong with a broken catalog", () => {
    const c2 = chapterLike(CHAPTER_1, "c2", 2, 1);
    const broken: StoryCatalog = [
      CHAPTER_1,
      {
        ...c2,
        finale: "c2-t9",
        stages: [
          { ...c2.stages[1], after: ["c2-t1"] },
          { ...c2.stages[0], id: "c2-t2" },
          {
            ...c2.stages[2],
            goals: [
              c2.stages[2].goals[1],
              ...c2.stages[2].goals.slice(1),
            ] as never,
          },
          { ...c2.stages[3], id: "Bad Id" },
          { ...c2.stages[4], place: { court: "nowhere" as never } },
          {
            ...c2.stages[5],
            foes: [{ champion: "nobody" as never, level: "easy" }],
          },
        ],
        chests: [
          { stars: 20, reward: {} },
          { stars: 10, reward: {} },
          { stars: 99, reward: {} },
        ],
      },
    ];
    const problems = storyCatalogProblems(broken).join("\n");
    expect(problems).toContain(
      "c2-t2 opens after c2-t1, which is not an earlier stage",
    );
    expect(problems).toContain("stage c2-t2 appears twice");
    expect(problems).toContain(`needs three goals, "clear" first`);
    expect(problems).toContain(`stage "Bad Id" is not a stable id`);
    expect(problems).toContain("no such court: nowhere");
    expect(problems).toContain("no such champion: nobody");
    expect(problems).toContain("finale c2-t9 is not one of its stages");
    expect(problems).toContain("chest at 10 stars is out of order");
    expect(problems).toContain(
      "chest at 99 stars is out of order or out of reach",
    );
  });

  it("keeps versions an older app can follow", () => {
    const c2 = chapterLike(CHAPTER_1, "c2", 2, 2);
    const problems = storyCatalogProblems([
      {
        ...CHAPTER_1,
        since: 3,
        stages: CHAPTER_1.stages.map((s) => ({ ...s, since: 3 })),
      },
      {
        ...c2,
        stages: c2.stages.map((s, i) =>
          // A stage newer than the one that opens after it; the finale late.
          i === 0
            ? { ...s, since: 4 }
            : s.id === c2.finale
              ? { ...s, since: 5 }
              : s,
        ),
      },
    ]).join("\n");
    expect(problems).toContain(
      "c2 is older (since 2) than the chapter before it",
    );
    expect(problems).toContain(
      "c2-t2 opens after c2-t1, which is newer than it",
    );
    expect(problems).toContain("c2's finale must come with the chapter");
  });
});

describe("chapter 1's rewards (05-rewards.md)", () => {
  it("pays its stages and chests 1,000 coins, 900 XP and 32 shards", () => {
    // After the trim (T6 and S1 cut): seven stages at 50 coins, 100 XP and
    // 2 shards, the Keeper 150, 200 and 8, and the chests 60, 100, 140 (and
    // 10 shards) and 200 (docs/story-rewards.md). The region's side quests
    // and collectibles come with the region.
    expect(storyChapterTotals(CHAPTER_1)).toEqual({
      coins: 1000,
      xp: 900,
      shards: 32,
    });
  });

  it("pays 100 XP a stage, 200 the Keeper", () => {
    expect(
      Object.fromEntries(CHAPTER_1.stages.map((s) => [s.id, s.firstClear.xp])),
    ).toEqual({
      "c1-t1": 100,
      "c1-t2": 100,
      "c1-t3": 100,
      "c1-t4": 100,
      "c1-t5": 100,
      "c1-t7": 100,
      "c1-t8": 200,
      "c1-s2": 100,
    });
  });

  it("pays 50 a stage, 150 the Keeper; a chest every 6 stars", () => {
    const coins = Object.fromEntries(
      CHAPTER_1.stages.map((s) => [s.id, s.firstClear.coins]),
    );
    expect(coins).toEqual({
      "c1-t1": 50,
      "c1-t2": 50,
      "c1-t3": 50,
      "c1-t4": 50,
      "c1-t5": 50,
      "c1-t7": 50,
      "c1-t8": 150,
      "c1-s2": 50,
    });
    expect(CHAPTER_1.chests.map((c) => [c.stars, c.reward.coins])).toEqual([
      [6, 60],
      [12, 100],
      [18, 140],
      [24, 200],
    ]);
  });

  it("builds the receipt the database pays from", () => {
    const receipt = storyStageReceipt(CHAPTER_1, {
      accountId: "a",
      stageId: "c1-t5",
      stars: 0b011,
      seconds: 61,
      champion: "terradon",
      encore: false,
    });
    expect(receipt.firstClear).toEqual({
      ref: "stage:c1-t5",
      coins: 50,
      xp: 100,
      shards: 2,
      titles: [],
      items: [],
    });
    expect(receipt.chests.map((c) => [c.ref, c.stars])).toEqual([
      ["chest:c1:6", 6],
      ["chest:c1:12", 12],
      ["chest:c1:18", 18],
      ["chest:c1:24", 24],
    ]);
    expect(() =>
      storyStageReceipt(CHAPTER_1, { ...receipt, stageId: "c2-t1" }),
    ).toThrow(/c2-t1 is not in chapter c1/);
  });
});

describe("stars", () => {
  it("are three bits, the first for the clear", () => {
    expect(starsOf([true, false, false])).toBe(0b001);
    expect(starsOf([false, true, true])).toBe(ALL_STARS);
    expect([0, 1, 2, 3, 7].map(starCount)).toEqual([0, 1, 1, 2, 3]);
    expect([1, 3, 5, 7].every(isWinStars)).toBe(true);
    expect([0, 2, 4, 6, 8, 1.5, -1].some(isWinStars)).toBe(false);
  });
});

describe("what an app is shown (06-review.md, point 5)", () => {
  it("reads the app's content version, and none from an old app", () => {
    expect(storyContentOf("1")).toBe(1);
    expect(storyContentOf("12")).toBe(12);
    for (const raw of [undefined, "", "x", "-1", "1.5", ["1"], "9999999"])
      expect(storyContentOf(raw)).toBe(0);
  });

  it("never gives an app a chapter, stage or item newer than it", () => {
    const c2 = chapterLike(CHAPTER_1, "c2", 2, 2);
    const catalog: StoryCatalog = [
      {
        ...CHAPTER_1,
        stages: [
          ...CHAPTER_1.stages.map((s) =>
            s.id === "c1-t1"
              ? {
                  ...s,
                  firstClear: {
                    ...s.firstClear,
                    titles: [
                      { id: "Old Title", since: 1 },
                      { id: "New Title", since: 2 },
                    ],
                  },
                }
              : s,
          ),
          { ...CHAPTER_1.stages[0], id: "c1-s3", after: [], since: 2 },
        ],
      },
      c2,
    ];
    expect(knownCatalog(catalog, 0)).toEqual([]);
    const one = knownCatalog(catalog, 1);
    expect(one.map((c) => c.id)).toEqual(["c1"]);
    expect(one[0].stages.map((s) => s.id)).not.toContain("c1-s3");
    expect(one[0].stages[0].firstClear.titles).toEqual([
      { id: "Old Title", since: 1 },
    ]);
    const two = knownCatalog(catalog, 2);
    expect(two.map((c) => c.id)).toEqual(["c1", "c2"]);
    expect(two[0].stages.map((s) => s.id)).toContain("c1-s3");
  });
});

describe("side stages and room rules", () => {
  it("lists a side stage after a trail stage, and checks room rules exist", () => {
    const stages = CHAPTER_1.stages.map((s) =>
      s.id === "c1-s2"
        ? { ...s, follows: "c1-s2" }
        : s.id === "c1-t1"
          ? {
              ...s,
              follows: "c1-t2",
              rules: [{ kind: "mutator" as const, id: "nope" as never }],
            }
          : s,
    );
    const problems = storyCatalogProblems([{ ...CHAPTER_1, stages }]).join(
      "\n",
    );
    expect(problems).toContain(
      "stage c1-s2 must follow a trail stage before it",
    );
    expect(problems).toContain(
      "stage c1-t1 must follow a trail stage before it",
    );
    expect(problems).toContain("c1-t1 has no such room rule: nope");
  });
  // Chapter 2 showed side stage 2 first (24 Dec 2026).
  it("lists the side stages in the order the trail passes them", () => {
    const [side] = CHAPTER_1.stages.filter((s) => s.trail === "side");
    const then = (follows: string) =>
      storyCatalogProblems([
        {
          ...CHAPTER_1,
          stages: [...CHAPTER_1.stages, { ...side, id: "c1-s9", follows }],
        },
      ]).filter((p) => p.includes("further on the trail"));
    expect(then("c1-t5")).toEqual([]);
    expect(then("c1-t2")).toEqual([
      "stage c1-s9 is listed after a side stage further on the trail, so the numbers players see run backwards",
    ]);
  });
});

describe("the release list (04-systems.md, section 0.5)", () => {
  const c2 = chapterLike(CHAPTER_1, "c2", 2, 2);
  const catalog: StoryCatalog = [CHAPTER_1, c2];
  const none = { stages: [], claims: [] };

  it("names a gap, a wrong order, an unknown chapter and a bad date", () => {
    expect(
      storyReleaseProblems([{ chapter: "c1", released: true }], catalog),
    ).toEqual([]);
    expect(
      storyReleaseProblems(
        [
          { chapter: "c1", released: false },
          { chapter: "c2", released: true, date: "next Friday" },
        ],
        catalog,
      ),
    ).toEqual([
      "release row 2 (c2): released after a chapter that isn't",
      "release row 2 (c2): its date next Friday is not a day like 2027-01-15",
    ]);
    expect(
      storyReleaseProblems([{ chapter: "c2", released: false }], catalog),
    ).toEqual(["release row 1 (c2): out of order, place 1 is c1"]);
    expect(
      storyReleaseProblems([{ chapter: "c9", released: false }], catalog),
    ).toEqual(["release row 1 (c9): not a chapter of the catalog"]);
  });

  it("tells an old app only the numbers of chapters it can't show, and the days ahead", () => {
    const releases = [
      { chapter: "c1", released: true },
      { chapter: "c2", released: false, date: "2027-01-15" },
    ];
    const old = buildStoryState(none, releases, 0, catalog);
    expect(old).toEqual({
      content: 0,
      chapters: [],
      friends: [],
      needsUpdate: [{ order: 1 }],
      upcoming: [{ order: 2, date: "2027-01-15" }],
    });
    expect(JSON.stringify(old)).not.toMatch(/c1|c2/);
    const now = buildStoryState(none, releases, 1, catalog);
    expect(now.chapters.map((c) => c.id)).toEqual(["c1"]);
    expect(now.needsUpdate).toEqual([]);
  });

  it("holds a chapter back from builds below its row's content", () => {
    const releases = [{ chapter: "c1", released: true, minContent: 3 }];
    expect(buildStoryState(none, releases, 2, catalog).needsUpdate).toEqual([
      { order: 1 },
    ]);
    expect(buildStoryState(none, releases, 3, catalog).chapters).toHaveLength(
      1,
    );
  });
});
