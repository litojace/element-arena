import { expect, test } from "@playwright/test";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import {
  checkEveryPage,
  COMIC_RUNS,
  label,
  openComic,
  openOver,
} from "./comic-reading";

// Every story comic but chapter 1's opening (story-comic.spec.ts), read to
// its end and checked box by box: a comic added to COMICS is read here with
// nothing to add, in each of COMIC_RUNS.
const CHAPTERS = new Map<string, string[]>();
for (const { id } of COMICS) {
  if (id === "ch1.opening") continue;
  const chapter = id.split(".")[0];
  CHAPTERS.set(chapter, [...(CHAPTERS.get(chapter) ?? []), id]);
}
/** The replies to pick to read every page: one a page follows, or the first. */
function repliesToRead(comic: Comic): (string | undefined)[] {
  const followed = comic.pages.flatMap((p) => p.after ?? []);
  return followed.length ? followed : [undefined];
}

for (const [chapter, ids] of CHAPTERS)
  for (const { lang, size } of COMIC_RUNS)
    test(`${chapter}'s other comics read whole in ${lang} at ${label(size)}`, async ({
      browser,
    }, info) => {
      test.setTimeout(300_000);
      const { context, page, errors } = await openComic(
        browser,
        ids[0],
        lang,
        size,
      );
      try {
        for (const [i, id] of ids.entries()) {
          const comic = COMICS.find((c) => c.id === id)!;
          // Once for each reply that a page follows, so all are read.
          const read = new Set<string>();
          for (const [j, reply] of repliesToRead(comic).entries()) {
            if (i || j) await openOver(page, id);
            const pages = await checkEveryPage(
              page,
              `${id}-${lang}-${label(size)}${reply ? `-${reply}` : ""}`,
              size,
              { info, reply },
            );
            pages.forEach((p) => read.add(p));
          }
          expect([...read].sort(), id).toEqual(
            comic.pages.map((p) => p.id).sort(),
          );
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
