import { expect, test } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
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
// two longest headings' languages at 844x390, on a phone with an island and
// on a desktop.
const CHAPTERS = new Map<string, string[]>();
for (const { id } of COMICS) {
  if (id === "ch1.opening") continue;
  const chapter = id.split(".")[0];
  CHAPTERS.set(chapter, [...(CHAPTERS.get(chapter) ?? []), id]);
}
const SMALLEST: Size = { width: 667, height: 375, phone: true };
/** Its panel is a little wider for its height than the others': figures and
 *  bubbles stand elsewhere on the scene (28 Dec: three pages, only here). */
const MIDDLE: Size = { width: 844, height: 390, phone: true };
const RUNS: { lang: Locale; size: Size }[] = [
  ...(["en", "vi", "es", "zh-Hans", "ja", "ko"] as const).map((lang) => ({
    lang,
    size: SMALLEST,
  })),
  ...(["vi", "es"] as const).map((lang) => ({ lang, size: MIDDLE })),
  { lang: "vi", size: { width: 852, height: 393, phone: true, inset: ISLAND } },
  { lang: "es", size: { width: 1440, height: 900, phone: false } },
];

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
/** Its time, twice the slowest: chapter 3's third part took 6.5 min on CI at
 *  1440x900 (27 Dec), up to 8 times as long as in the cloud container. */
const TIME_A_TEST = 840_000;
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
  for (const { lang, size } of RUNS)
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
