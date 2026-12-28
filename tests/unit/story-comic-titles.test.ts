import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";

/**
 * The Notebook lists a chapter's comics by title, and the trail names each
 * stop with it: two with the same words can't be told apart. All 14 of
 * chapter 5's were once "Main Character" (23 Dec).
 */

/** A stage's comic before it and the one after, one title on purpose. */
const PAIRS: readonly (readonly [string, string])[] = [
  ["ch3.wick", "ch3.wick-lit"],
  ["ch4.edge", "ch4.back-again"],
];
/** Chapters whose comics have only the chapter's title so far. */
const NOT_NAMED_YET: readonly string[] = ["c2"];

const stageOf = ({ place }: Comic) =>
  "before" in place ? place.before : place.after;
const isPair = (a: Comic, b: Comic) =>
  PAIRS.some(
    ([before, after]) =>
      (a.id === before && b.id === after) ||
      (a.id === after && b.id === before),
  );

describe("the comics' titles", () => {
  const named = STORY_CHAPTERS.filter(({ id }) => !NOT_NAMED_YET.includes(id));
  it.each(named.map((chapter) => [chapter.id, chapter] as const))(
    "%s: no two comics share one, in any language",
    (_, chapter) => {
      const stages = new Set<string>(chapter.stages.map(({ id }) => id));
      const comics = COMICS.filter((comic) => stages.has(stageOf(comic)));
      const shared = LOCALES.flatMap(({ id: locale }) =>
        comics.flatMap((a, i) =>
          comics
            .slice(i + 1)
            .filter(
              (b) =>
                MESSAGES[locale][a.title] === MESSAGES[locale][b.title] &&
                !isPair(a, b),
            )
            .map(
              (b) =>
                `${locale}: ${a.id}, ${b.id}: ${MESSAGES[locale][a.title]}`,
            ),
        ),
      );
      expect(shared).toEqual([]);
    },
  );

  it("a pair that shares one stands before and after the same stage", () => {
    for (const ids of PAIRS) {
      const [before, after] = ids.map((id) =>
        COMICS.find((comic) => comic.id === id)!,
      );
      expect(before.place, ids[0]).toHaveProperty("before");
      expect(after.place, ids[1]).toHaveProperty("after");
      expect(stageOf(after), ids.join(", ")).toBe(stageOf(before));
    }
  });
});
