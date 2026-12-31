import { describe, expect, it } from "vitest";
import {
  friendUps,
  friendUpsMarkup,
} from "../../apps/client/src/story/friend-ups";
import {
  chapterFriends,
  nextHeart,
} from "../../apps/client/src/story/world/friends";
import { friendsBlock } from "../../apps/client/src/story/world/friends-view";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import type { StoryState } from "../../packages/shared/src/story/progress";
import { CHAPTER_1 } from "../../packages/shared/src/story/chapters/c1";
import {
  ALL_HEARTS,
  friendRef,
} from "../../packages/shared/src/story/friendship";
import type { StoryChapter } from "../../packages/shared/src/story/types";

// What the client says about friendships: the next heart to go for in the
// World Notebook (story/world/friends.ts) and the ones a win raised on its
// results sheet (story/friend-ups.ts).
const next = (...args: Parameters<typeof nextHeart>) => {
  const n = nextHeart(...args);
  return n.kind === "stage" ? n.stage.id : n.kind;
};

describe("the next heart", () => {
  const shown = [CHAPTER_1];
  it("is an open road's stage before the Keeper, then the Keeper as them", () => {
    expect(chapterFriends(CHAPTER_1)).toEqual([
      "wombolder",
      "terradon",
      "pangrove",
    ]);
    expect(next("wombolder", 0, shown)).toBe("c1-s2");
    expect(next("wombolder", 0b010, shown)).toBe("c1-t8");
    expect(next("wombolder", 0b011, shown)).toBe("as");
    expect(next("wombolder", ALL_HEARTS, shown)).toBe("done");
  });

  it("waits for a later chapter only when nothing is left to win now", () => {
    expect(next("pangrove", 0b001, shown)).toBe("as");
    expect(next("pangrove", 0b101, shown)).toBe("later");
    const c2: StoryChapter = {
      ...CHAPTER_1,
      id: "c2",
      order: 2,
      stages: [{ ...CHAPTER_1.stages[0], id: "c2-t1" }],
      friends: [{ champion: "pangrove", deed: 2, stage: "c2-t1" }],
    };
    expect(next("pangrove", 0b001, [CHAPTER_1, c2])).toBe("c2-t1");
  });
});

describe("a deed in the finale", () => {
  /** Pangrove's line on chapter 1's page, its first heart won. */
  const line = (sent: string[]) => {
    const state = {
      chapters: sent.map((id) => ({ id })),
      friends: [{ champion: "pangrove", hearts: 0b001 }],
    } as unknown as StoryState;
    return friendsBlock(CHAPTER_1, state, STORY_CHAPTERS);
  };
  it("is told by the finale's name, never by a chapter's number", () => {
    expect(line(["c1", "finale"])).toContain("Finale · Clear Stage 1");
    expect(line(["c1", "finale"])).not.toMatch(/chapter 8/i);
  });
  it("isn't told before the finale is there", () => {
    expect(line(["c1"])).not.toContain("Finale");
  });
});

describe("the friendships a win raised", () => {
  const paid = (ref: string, shards = 0) => ({
    ref,
    coins: 0,
    xp: 0,
    shards,
    titles: [],
    items: [],
  });
  it("are one line a champion, at the highest level, with its shards", () => {
    expect(
      friendUps([
        paid("stage:c1-t8", 10),
        paid(friendRef("wombolder", 2)),
        paid(friendRef("wombolder", 3), 30),
        paid(friendRef("terradon", 1)),
      ]),
    ).toEqual([
      { champion: "wombolder", level: 3, shards: 30 },
      { champion: "terradon", level: 1, shards: 0 },
    ]);
  });

  it("say each champion's name where a phone's row shows only its face", () => {
    const row = friendUpsMarkup(friendUps([paid(friendRef("pangrove", 1))]));
    expect(row).toMatch(/role="img" aria-label="[^"]*Pangrove/);
    expect(friendUpsMarkup(friendUps([paid("stage:c1-t1")]))).toBe("");
  });

  it("leave out a champion this app doesn't know, and other payouts", () => {
    expect(friendUps([paid("friend:newcomer:1"), paid("chest:c1:6")])).toEqual(
      [],
    );
  });
});
