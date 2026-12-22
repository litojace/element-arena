// The story's star chests (story/chest/): which of the four a chapter's
// chest is, that no two are told apart by size or colour alone, that each
// state has its own marks, and that each is drawn once.
import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  chestArt,
  type ChestState,
} from "../../apps/client/src/story/chest/chest-art";
import {
  CHEST_TIERS,
  chestTier,
} from "../../apps/client/src/story/chest/chest-tiers";

const STATES: ChestState[] = ["closed", "ready", "open"];
const chapter = {
  element: "Water",
  chests: [6, 12, 18, 24].map((stars) => ({ stars })),
};
const art = (stars: number, state: ChestState) =>
  chestArt({ chapter, stars, state, place: "trail" });

describe("which chest", () => {
  it("goes up in order, the chapter's last the grandest", () => {
    expect(
      chapter.chests.map((c) => chestTier(chapter.chests, c.stars)),
    ).toEqual([0, 1, 2, 3]);
    const two = [{ stars: 5 }, { stars: 9 }];
    expect(two.map((c) => chestTier(two, c.stars))).toEqual([0, 3]);
  });

  it("covers every chapter, one of each", () => {
    for (const c of STORY_CHAPTERS) {
      const tiers = c.chests.map((x) => chestTier(c.chests, x.stars));
      expect(new Set(tiers).size, c.id).toBe(tiers.length);
      expect(tiers.at(-1), c.id).toBe(CHEST_TIERS.length - 1);
    }
  });

  it("still draws a chest this build's chapter doesn't list", () => {
    // A server ahead of the app may pay one: never a crash on the results.
    expect(chestTier(chapter.chests, 15)).toBe(2);
    expect(chestTier(chapter.chests, 30)).toBe(3);
  });
});

describe("the drawing", () => {
  it("has a shape and a material of its own for each chest", () => {
    const of = (pick: (t: (typeof CHEST_TIERS)[number]) => string) =>
      new Set(CHEST_TIERS.map(pick)).size;
    expect(of((t) => t.lid.d)).toBe(4);
    expect(of((t) => t.body.of)).toBe(4);
  });

  it("tells each state by its marks, not its colour", () => {
    const check = 'cx="37.4"';
    for (const { stars } of chapter.chests) {
      const [closed, ready, open] = STATES.map((s) => art(stars, s));
      expect(closed).not.toContain("chest-shine");
      expect(closed).not.toContain(check);
      expect(ready).toContain("chest-shine");
      expect(ready).not.toContain(check);
      expect(open).toContain(check);
      expect(open).not.toContain("chest-shine");
    }
  });

  it("wears the chapter's element, by its token", () => {
    expect(art(24, "closed")).toContain("--chest-el:var(--el-water)");
    expect(art(24, "closed")).toContain("var(--chest-el)");
  });

  it("is the same words every time, with ids no other place shares", () => {
    const ids = (html: string) =>
      [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    const all = (["trail", "result"] as const).flatMap((place) =>
      chapter.chests.flatMap(({ stars }) =>
        STATES.flatMap((state) =>
          ids(chestArt({ chapter, stars, state, place })),
        ),
      ),
    );
    expect(new Set(all).size).toBe(all.length);
    expect(art(18, "ready")).toBe(art(18, "ready"));
  });
});
