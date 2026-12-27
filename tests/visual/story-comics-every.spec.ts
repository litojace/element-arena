import { expect, test } from "@playwright/test";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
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
/**
 * The replies a comic is read once for: each that a page waits on, and one
 * that none does (none at all: one plain read). Replies that lead to the same
 * pages read the same, and their buttons are all checked on their own page.
 */
const answers = (comic: Comic): (string | undefined)[] => {
  const ids = comic.pages.flatMap((p) => (p.replies ?? []).map((r) => r.id));
  const leads = (id: string) => comic.pages.some((p) => p.after === id);
  const same = ids.find((id) => !leads(id));
  const each = ids.filter((id) => leads(id) || id === same);
  return each.length ? each : [undefined];
};
/**
 * The pages a reader sees who answers each page that asks as checkEveryPage
 * does: `reply` where it is one of the page's own, else its first.
 */
const pagesAfter = (comic: Comic, reply?: string) => {
  const picked = comic.pages.map(
    ({ replies = [] }) =>
      (replies.find((r) => r.id === reply) ?? replies[0])?.id,
  );
  return comic.pages
    .filter((p) => !p.after || picked.includes(p.after))
    .map((p) => p.id);
};

/** What one test reads at most: 40 ran out of the test's time. */
const PAGES_A_TEST = 20;
/** Its time, twice the slowest: chapter 2's second part took 4.3 min on a
 *  quick CI runner at 1440x900 (13 s a page, where the cloud container takes
 *  2) and over 5, by its neighbours about 5.6, on a slow one (26 Dec). */
const TIME_A_TEST = 720_000;
const readings = (comic: Comic) =>
  answers(comic).reduce((n, reply) => n + pagesAfter(comic, reply).length, 0);
/** A chapter's comics in order, cut into tests of about that many pages. */
const partsOf = (ids: readonly string[]) => {
  const parts: string[][] = [[]];
  let pages = 0;
  for (const id of ids) {
    const more = readings(COMICS.find((c) => c.id === id)!);
    if (pages && pages + more > PAGES_A_TEST) {
      parts.push([]);
      pages = 0;
    }
    parts.at(-1)!.push(id);
    pages += more;
  }
  return parts;
};
const TESTS = [...CHAPTERS].flatMap(([chapter, ids]) =>
  partsOf(ids).map((part, i, all) => ({
    name: `${chapter}'s other comics${all.length > 1 ? ` (${i + 1} of ${all.length})` : ""}`,
    ids: part,
  })),
);

for (const { name, ids } of TESTS)
  for (const { lang, size } of COMIC_RUNS)
    test(`${name} read whole in ${lang} at ${label(size)}`, async ({
      browser,
    }, info) => {
      test.setTimeout(TIME_A_TEST);
      const { context, page, errors } = await openComic(
        browser,
        ids[0],
        lang,
        size,
      );
      try {
        for (const [i, id] of ids.entries()) {
          const comic = COMICS.find((c) => c.id === id)!;
          // Read once for each answer: a page after a reply shows only then.
          for (const [r, reply] of answers(comic).entries()) {
            if (i || r) await openOver(page, id);
            const pages = await checkEveryPage(
              page,
              [id, reply, lang, label(size)].filter(Boolean).join("-"),
              size,
              { info, reply },
            );
            expect(pages, `${id} ${reply ?? ""}`).toEqual(
              pagesAfter(comic, reply),
            );
          }
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
