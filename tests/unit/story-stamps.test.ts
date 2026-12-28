// Story mode's chapter stamps on the player card (docs/story-rewards.md,
// "The chapter stamp"): which claims earn one and turn it gold, how each
// look is drawn, and that nothing is asked or shown while story mode is off.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import {
  chapterStamps,
  stampRefs,
} from "../../packages/shared/src/story/stamps";
import type { StoryChapter } from "../../packages/shared/src/story/types";
import { setLocale } from "../../apps/client/src/i18n";
import {
  cardStamps,
  stampLook,
  stampMark,
} from "../../apps/client/src/story/chapter-stamp";
import { loadStamps } from "../../apps/client/src/story/load-stamps";
import * as flag from "../../apps/client/src/story/story-flag";

const C1 = STORY_CHAPTERS[0]!;
const C2: StoryChapter = {
  ...C1,
  id: "c2",
  order: 2,
  finale: "c2-t8",
  chests: [{ ...C1.chests[0]!, stars: 6 }],
};

beforeEach(async () => {
  await setLocale("en");
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("which stamps a player has", () => {
  it("comes with the Keeper, and turns gold with every star", () => {
    expect(chapterStamps([], [C1])).toEqual([]);
    expect(chapterStamps(["stage:c1-t7", "chest:c1:18"], [C1])).toEqual([]);
    expect(chapterStamps(["stage:c1-t8", "chest:c1:18"], [C1])).toEqual([
      { order: 1, gold: false },
    ]);
    expect(chapterStamps(["stage:c1-t8", "chest:c1:24"], [C1])).toEqual([
      { order: 1, gold: true },
    ]);
  });
  it("reads each chapter's own rewards, in the story's order", () => {
    expect(stampRefs([C1, C2])).toEqual([
      "stage:c1-t8",
      "chest:c1:24",
      "stage:c2-t8",
      "chest:c2:6",
    ]);
    expect(
      chapterStamps(["stage:c1-t8", "stage:c2-t8", "chest:c2:6"], [C2, C1]),
    ).toEqual([
      { order: 1, gold: false },
      { order: 2, gold: true },
    ]);
  });
});

describe("the stamps on a card", () => {
  it("shows nothing before the first", () => {
    expect(cardStamps(undefined)).toBe("");
    expect(cardStamps([])).toBe("");
  });
  it("says the chapter and tells gold apart by more than its colour", () => {
    const earned = cardStamps([{ order: 1, gold: false }]);
    const gold = cardStamps([{ order: 1, gold: true }]);
    expect(earned).toContain('aria-label="Stonewool Vale: Keeper beaten"');
    expect(earned).toContain("--k:var(--el-earth)");
    expect(earned).not.toContain("story-stamp-star");
    expect(gold).toContain('aria-label="Stonewool Vale: every star"');
    expect(gold).toContain("story-stamp-star");
  });
});

describe("the stamp in your own Notebook", () => {
  /** Chapter 1 as the server sends it, with these rewards claimed. */
  const state = (claims: string[]) =>
    buildStoryState(
      {
        stages: C1.stages
          .filter(({ id }) => claims.includes(`stage:${id}`))
          .map(({ id }) => ({
            id,
            stars: 1,
            bestSeconds: 60,
            clears: 1,
            encore: false,
          })),
        claims,
      },
      [{ chapter: "c1", released: true }],
      STORY_CONTENT,
      [C1],
    ).chapters[0]!;

  it("is a dashed ring until the Keeper is beaten", () => {
    expect(stampLook(state(["stage:c1-t7"]))).toBe("empty");
    expect(stampMark(1, "empty", "wm-stamp")).toContain(
      'class="story-stamp is-empty wm-stamp"',
    );
  });
  it("then looks as it does on your card, gold only at every star", () => {
    for (const claims of [
      ["stage:c1-t8"],
      ["stage:c1-t8", "chest:c1:6", "chest:c1:12", "chest:c1:18"],
      ["stage:c1-t8", "chest:c1:24"],
    ]) {
      const [card] = chapterStamps(claims, [C1]);
      const look = stampLook(state(claims));
      expect(look, claims.join()).toBe(card!.gold ? "gold" : "earned");
      expect(cardStamps([card!])).toContain(stampMark(1, look));
    }
  });
});

describe("reading them from the server", () => {
  const answer = { stamps: [{ order: 1, gold: true }] };
  it("asks for yours, or a friend's", async () => {
    const get = vi.fn(async () => answer);
    expect(await loadStamps(get)).toEqual(answer.stamps);
    await loadStamps(get, "a b");
    expect(get.mock.calls).toEqual([
      ["/api/story/stamps"],
      ["/api/story/stamps?player=a%20b"],
    ]);
  });
  it("asks nothing while story screens are off", async () => {
    vi.spyOn(flag, "storyScreensAllowed").mockReturnValue(false);
    const get = vi.fn(async () => answer);
    expect(await loadStamps(get)).toEqual([]);
    expect(get).not.toHaveBeenCalled();
  });
  it("leaves the card without them when they can't be read", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fail = (status: number) => async () => {
      throw Object.assign(new Error("no"), { status });
    };
    expect(await loadStamps(fail(404))).toEqual([]);
    expect(warn).not.toHaveBeenCalled(); // the server's switch is off
    expect(await loadStamps(fail(503))).toEqual([]);
    expect(await loadStamps(async () => ({ stamps: [{ order: 9 }] }))).toEqual(
      [],
    );
    expect(warn).toHaveBeenCalledTimes(2);
  });
});
