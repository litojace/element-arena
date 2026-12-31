// The Notebook's "So far" (apps/client/src/story/world/so-far.ts): two lines
// for each chapter finished, newest first, and never one of a chapter that
// isn't.
import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import type { StoryChapter } from "../../packages/shared/src/story/types";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { stampMark } from "../../apps/client/src/story/chapter-stamp";
import { soFar, soFarPage } from "../../apps/client/src/story/world/so-far";
import type { RegionCard } from "../../apps/client/src/story/world/world-model";
import { storyWordIds } from "../helpers/story-words";

const PREFIX = "story.sofar.";

/** Chapter `order`'s region, as far as "So far" reads it. */
const card = (order: number, kind: "gold" | "done" | "open" | "locked") => {
  const chapter = {
    ...STORY_CHAPTERS[0],
    id: `c${order}`,
    order,
  } as StoryChapter;
  return {
    region: { order },
    status:
      kind === "locked"
        ? { kind }
        : {
            kind: "open",
            chapter,
            state: {
              done: kind !== "open",
              chests: [
                { stars: 6, claimed: true },
                { stars: 24, claimed: kind === "gold" },
              ],
            },
          },
  } as unknown as RegionCard;
};
const said = (key: string) => (key.includes(".c4.") ? "" : key);

describe('the Notebook\'s "So far"', () => {
  it("tells each chapter finished, newest first", () => {
    const told = soFar(
      [card(1, "done"), card(2, "done"), card(3, "open"), card(5, "locked")],
      said,
    );
    expect(told.map((x) => x.lines)).toEqual([
      ["story.sofar.c2.one", "story.sofar.c2.two"],
      ["story.sofar.c1.one", "story.sofar.c1.two"],
    ]);
  });

  it("is not there for a chapter without lines, nor for a new player", () => {
    expect(soFar([card(4, "done")], said)).toEqual([]);
    expect(soFar([card(1, "open"), card(2, "locked")])).toEqual([]);
  });

  it("draws the chapter's stamp, its name and its two lines", () => {
    const page = soFarPage(soFar([card(1, "done")]), {
      kick: () => "Chapter 1",
    });
    expect(page).toContain("Cragmuff was holding the mountain up alone.");
    expect(page.match(/<p>/g)).toHaveLength(2);
    // The same stamp as on the player card, in its Keeper's colour.
    expect(page).toContain(stampMark(1, "earned", "wm-stamp"));
    // And gold with its star at every star, as there.
    expect(soFarPage(soFar([card(1, "gold")]), { kick: () => "" })).toContain(
      stampMark(1, "gold", "wm-stamp"),
    );
  });

  it("has two lines of at most 80 characters for a chapter that has any", () => {
    for (const [lang, lines] of Object.entries(MESSAGES)) {
      const keys = Object.keys(lines).filter((k) => k.startsWith(PREFIX));
      const { inGame, early } = storyWordIds(lines, PREFIX);
      const said = [...inGame, ...early];
      const ids = new Set(said.map((id) => id.split(".")[0]));
      expect(said.sort(), lang).toEqual(
        [...ids].flatMap((id) => [`${id}.one`, `${id}.two`]).sort(),
      );
      for (const key of keys)
        expect(
          lines[key as keyof typeof lines].length,
          `${lang} ${key}`,
        ).toBeLessThanOrEqual(80);
    }
  });
});
