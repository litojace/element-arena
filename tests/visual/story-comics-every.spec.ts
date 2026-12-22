import { expect, test } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import {
  checkEveryPage,
  comicsByChapter,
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
const CHAPTERS = [...comicsByChapter()].map(
  ([chapter, comics]) =>
    [
      chapter,
      comics.filter((c) => c.id !== "ch1.opening").map((c) => c.id),
    ] as const,
);
const SMALLEST: Size = { width: 667, height: 375, phone: true };
const RUNS: { lang: Locale; size: Size }[] = [
  ...(["en", "vi", "es", "zh-Hans", "ja", "ko"] as const).map((lang) => ({
    lang,
    size: SMALLEST,
  })),
  { lang: "vi", size: { width: 852, height: 393, phone: true, inset: ISLAND } },
  { lang: "es", size: { width: 1440, height: 900, phone: false } },
];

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
          if (i) await openOver(page, id);
          const comic = COMICS.find((c) => c.id === id)!;
          // A cast that fails to paint leaves the words alone to read.
          const cast = comic.pages.flatMap((p) =>
            p.panels.flatMap((panel) => panel.actors),
          );
          expect(
            await page.locator(".story-comic .sc-actor").count(),
            `${id}: figures painted`,
          ).toBe(cast.length);
          const pages = await checkEveryPage(
            page,
            `${id}-${lang}-${label(size)}`,
            size,
            { info },
          );
          expect(pages, id).toEqual(comic.pages.map((p) => p.id));
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
