import { expect, test } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import {
  checkEveryPage,
  label,
  openComic,
  openOver,
  type Size,
} from "./comic-reading";
import { ISLAND } from "./ui-measure";

// Every story comic but chapter 1's opening (story-comic.spec.ts), read to
// its end and checked box by box: a comic added to COMICS is read here with
// nothing to add. In all six languages at the smallest phone, then in the
// two longest headings' languages on a phone with an island and a desktop.
const CHAPTERS = new Map<string, string[]>();
for (const { id } of COMICS) {
  if (id === "ch1.opening") continue;
  const chapter = id.split(".")[0];
  CHAPTERS.set(chapter, [...(CHAPTERS.get(chapter) ?? []), id]);
}
const SMALLEST: Size = { width: 667, height: 375, phone: true };
const RUNS: { lang: Locale; size: Size }[] = [
  ...(["en", "vi", "es", "zh-Hans", "ja", "ko"] as const).map((lang) => ({
    lang,
    size: SMALLEST,
  })),
  { lang: "vi", size: { width: 852, height: 393, phone: true, inset: ISLAND } },
  { lang: "es", size: { width: 1440, height: 900, phone: false } },
];

/** The replies to pick to read every page: one a page follows, or the first. */
function repliesToRead(comic: Comic): (string | undefined)[] {
  const followed = comic.pages.flatMap((p) => p.after ?? []);
  return followed.length ? followed : [undefined];
}

for (const [chapter, ids] of CHAPTERS)
  for (const { lang, size } of RUNS)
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
