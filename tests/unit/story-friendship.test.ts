import { describe, expect, it } from "vitest";
import {
  STORY_CHAPTERS,
  storyCatalogProblems,
} from "../../packages/shared/src/story/catalog";
import { CHAPTER_1 } from "../../packages/shared/src/story/chapters/c1";
import {
  ALL_HEARTS,
  FRIEND_LEVELS,
  KEEPER_HEART,
  friendHearts,
  friendOfRef,
  friendPayoutsDue,
  friendRef,
  heartCount,
  storyFriends,
} from "../../packages/shared/src/story/friendship";
import {
  buildStoryState,
  NO_STORY_PROGRESS,
  progressWith,
  type StoryProgress,
} from "../../packages/shared/src/story/progress";
import { storyStateSchema } from "../../packages/shared/src/story/state-schema";
import type { StoryChapter } from "../../packages/shared/src/story/types";

// Friendship (packages/shared/src/story/friendship.ts): each champion's
// three hearts come from stages the server saved as won, by the chapters'
// own rows, so a new chapter adds rows and no code.
/** Won as nobody a chapter makes a friend of, so no third heart comes of it. */
const STRANGER = "stranger";
const win = (
  progress: StoryProgress,
  stageId: string,
  champion = STRANGER,
  stars = 1,
) => progressWith(progress, { stageId, champion, stars });
const after = (...stages: (string | [string, string])[]) =>
  stages.reduce(
    (p, s) => (typeof s === "string" ? win(p, s) : win(p, ...s)),
    NO_STORY_PROGRESS,
  );
const hearts = (
  p: StoryProgress,
  champion: Parameters<typeof friendHearts>[1],
) => friendHearts(p, champion, STORY_CHAPTERS);

describe("a champion's hearts", () => {
  it("are none before a stage is won", () => {
    for (const champion of storyFriends(STORY_CHAPTERS))
      expect(hearts(NO_STORY_PROGRESS, champion)).toBe(0);
    expect(friendPayoutsDue(NO_STORY_PROGRESS, STORY_CHAPTERS)).toEqual([]);
  });

  it("each come with the stage its row names", () => {
    for (const row of STORY_CHAPTERS.flatMap((c) => c.friends)) {
      const before = hearts(NO_STORY_PROGRESS, row.champion);
      const now = hearts(after(row.stage), row.champion);
      expect(now & (1 << (row.deed - 1)), row.stage).not.toBe(0);
      expect(before).toBe(0);
    }
  });

  it("the third only with a Keeper won as the champion", () => {
    // The leads fight beside you there: not enough by itself.
    for (const { finale } of STORY_CHAPTERS)
      for (const champion of storyFriends(STORY_CHAPTERS))
        expect(
          hearts(after([finale, STRANGER]), champion) & KEEPER_HEART,
          `${finale}, ${champion}`,
        ).toBe(0);
    expect(
      hearts(after(["c1-t8", "wombolder"]), "wombolder") & KEEPER_HEART,
    ).not.toBe(0);
    expect(
      hearts(after(["c1-t8", "pangrove"]), "pangrove") & KEEPER_HEART,
    ).not.toBe(0);
    // Not with any other stage won as it.
    expect(hearts(after(["c1-t1", "pangrove"]), "pangrove")).toBe(0);
  });

  it("read progress saved before the champions were kept", () => {
    const old = {
      claims: [],
      stages: after("c1-t8").stages.map(({ wonAs: _, ...s }) => s),
    };
    expect(hearts(old, "terradon")).toBe(0b001);
  });
});

describe("what a level pays", () => {
  it("is due once each, the shards only with all three hearts", () => {
    const two = after("c1-s2", "c1-t8");
    expect(
      friendPayoutsDue(two, STORY_CHAPTERS).map((p) => [p.ref, p.shards]),
    ).toEqual([
      ["friend:wombolder:1", 0],
      ["friend:wombolder:2", 0],
      ["friend:terradon:1", 0],
    ]);
    const claims = friendPayoutsDue(two, STORY_CHAPTERS).map((p) => p.ref);
    const three = { ...win(two, "c1-t8", "wombolder"), claims };
    expect(friendPayoutsDue(three, STORY_CHAPTERS)).toEqual([
      expect.objectContaining({
        ref: "friend:wombolder:3",
        champion: "wombolder",
        shards: 30,
      }),
    ]);
  });

  it("never pays for a champion the story hasn't met", () => {
    // Beating chapter 1's Keeper as everyone else pays nobody's shards.
    const p = after(["c1-t8", "tidefin"], ["c1-t8", "voltkit"]);
    const due = friendPayoutsDue(p, [CHAPTER_1]);
    expect(due.map((d) => d.champion)).not.toContain("tidefin");
    expect(due.every((d) => d.shards === 0)).toBe(true);
  });

  it("counts a Keeper won as a champion before its own chapter", () => {
    // In any order: Tidefin's third heart first, its other two in chapter 2.
    const early = after(["c1-t8", "tidefin"]);
    expect(hearts(early, "tidefin")).toBe(KEEPER_HEART);
    const later = win(win(early, "c2-t5"), "c2-t8");
    const due = friendPayoutsDue(later, STORY_CHAPTERS).filter(
      (d) => d.champion === "tidefin",
    );
    expect(due.map((d) => [d.ref, d.shards])).toEqual([
      ["friend:tidefin:1", 0],
      ["friend:tidefin:2", 0],
      ["friend:tidefin:3", 30],
    ]);
  });

  it("names its ref both ways", () => {
    for (const level of FRIEND_LEVELS)
      expect(friendOfRef(friendRef("terradon", level))).toEqual({
        champion: "terradon",
        level,
      });
    for (const ref of ["stage:c1-t1", "chest:c1:6", "friend:terradon:4"])
      expect(friendOfRef(ref)).toBeUndefined();
    expect(heartCount(ALL_HEARTS)).toBe(3);
    expect(heartCount(0b101)).toBe(2);
  });
});

/** Chapter 2 as data only: a Water lead met here, and Pangrove's second deed. */
const C2: StoryChapter = {
  ...CHAPTER_1,
  id: "c2",
  order: 2,
  after: "c1",
  leads: ["tidefin", "terradon"],
  since: 2,
  finale: "c2-t8",
  chests: [],
  stages: [
    {
      ...CHAPTER_1.stages[3],
      id: "c2-t1",
      after: [],
      allies: ["tidefin"],
      foes: [{ champion: "pangrove", level: "easy" }],
      goals: CHAPTER_1.stages[3].goals.map((g) =>
        g.kind === "ally-no-down" ? { ...g, allies: ["tidefin"] } : g,
      ),
      since: 2,
    },
    {
      ...CHAPTER_1.stages.find((s) => s.kind === "keeper")!,
      id: "c2-t8",
      after: ["c2-t1"],
      allies: ["tidefin"],
      firstClear: {},
      since: 2,
    },
  ],
  friends: [
    { champion: "tidefin", deed: 1, stage: "c2-t8" },
    { champion: "tidefin", deed: 2, stage: "c2-t1" },
    { champion: "pangrove", deed: 2, stage: "c2-t1" },
  ],
};

describe("a later chapter", () => {
  const catalog = [CHAPTER_1, C2];
  it("adds only rows, and carries on a friendship begun before", () => {
    expect(storyCatalogProblems(catalog)).toEqual([]);
    const p = after("c1-t5", ["c1-t8", "pangrove"], "c2-t1");
    expect(friendHearts(p, "pangrove", catalog)).toBe(ALL_HEARTS);
    expect(friendHearts(p, "tidefin", catalog)).toBe(0b010);
  });

  it("shows an app only the friends of chapters it knows", () => {
    const releases = [
      { chapter: "c1", released: true },
      { chapter: "c2", released: true },
    ];
    const p = after("c1-t5", "c2-t1");
    const names = (content: number) =>
      buildStoryState(p, releases, content, catalog).friends.map(
        (f) => f.champion,
      );
    expect(names(0)).toEqual([]);
    expect(names(1)).toEqual(["wombolder", "terradon", "pangrove"]);
    expect(names(2)).toEqual(["wombolder", "terradon", "pangrove", "tidefin"]);
    // Hearts won in a chapter it can't draw still count, as stars do.
    const old = buildStoryState(p, releases, 1, catalog);
    expect(old.friends.find((f) => f.champion === "pangrove")?.hearts).toBe(
      0b011,
    );
    expect(storyStateSchema.parse(old)).toEqual(old);
  });

  it("is refused with a deed out of place, twice, or a lead without one", () => {
    const problems = storyCatalogProblems([
      CHAPTER_1,
      {
        ...C2,
        friends: [
          { champion: "tidefin", deed: 1, stage: "c1-t8" },
          { champion: "voltkit", deed: 1, stage: "c2-t1" },
          { champion: "wombolder", deed: 1, stage: "c2-t8" },
          { champion: "pangrove", deed: 2, stage: "c2-t1" },
          { champion: "pangrove", deed: 1, stage: "c2-t1" },
        ],
      },
    ]).join("\n");
    expect(problems).toMatch(/deed 1 with tidefin names c1-t8, not one of its/);
    expect(problems).toMatch(/voltkit names c2-t1, where it does not fight/);
    expect(problems).toMatch(/deed 1 with wombolder appears twice/);
    expect(problems).toMatch(
      /deed 1 with pangrove names c2-t1, its other deed's stage/,
    );
    expect(problems).toMatch(/lead tidefin has no friendship deed 2/);
  });
});
