import { expect, test, type Page } from "@playwright/test";
import { LOCALES } from "../../apps/client/src/i18n/all";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { captionProblems } from "./caption-contrast";
import { comicsByChapter, openComic, openOver } from "./comic-reading";

// Every chapter's captions can be read on their backdrops (owner, 22 Dec:
// ink words on Coilworks' night sky couldn't). A comic in the list
// (story/comic/comics.ts) is checked here with no line to add: each caption,
// in all six languages (their lines break in other places: English met the
// moon where Vietnamese and Spanish passed it), on the smallest phone and on
// a desktop. A caption on a dark place needs its backdrop's `light`
// (backdrops/backdrop.ts).
const SIZES = [
  { width: 667, height: 375, phone: true },
  { width: 1440, height: 900, phone: false },
] as const;

const captionsOf = (comic: Comic) =>
  comic.pages.flatMap((page) => page.panels.flatMap((p) => p.caption ?? []));

/** Only the pages that have a caption, whichever reply leads to them. */
const captionedPages = (comic: Comic): Comic => ({
  ...comic,
  pages: comic.pages
    .filter((page) => page.panels.some((p) => p.caption))
    .map(({ replies: _replies, after: _after, ...page }) => page),
});

/** Read the open `comic` to its end, checking its captions. */
async function readCaptions(page: Page, comic: Comic) {
  const seen: string[] = [];
  const problems: string[] = [];
  const open = page.locator(".story-comic:not(.is-closing)");
  const at = async () =>
    (await open.count())
      ? `${await open.getAttribute("data-page")}/${await open.getAttribute("data-shown")}`
      : "closed";
  for (let here = await at(); here !== "closed"; here = await at()) {
    const [id, shown] = here.split("/");
    const panel = comic.pages.find((p) => p.id === id)!.panels[+shown - 1];
    if (panel.caption) {
      seen.push(panel.caption);
      problems.push(...(await captionProblems(page, `${comic.id} ${here}`)));
    }
    // The first tap may only finish the panel's motion.
    await expect(async () => {
      if (await open.count()) await open.locator(".sc-next").click();
      expect(await at()).not.toBe(here);
    }).toPass({ timeout: 10_000 });
  }
  await expect(page.locator(".story-comic")).toHaveCount(0);
  expect(seen, `${comic.id}: captions read`).toEqual(captionsOf(comic));
  return problems;
}

for (const [chapter, all] of comicsByChapter()) {
  const comics = all.map(captionedPages).filter((c) => c.pages.length);
  for (const size of SIZES)
    for (const { id: lang } of LOCALES)
      test(`${chapter}'s captions read on their backdrops (${lang}, ${size.width}x${size.height})`, async ({
        browser,
      }) => {
        test.setTimeout(300_000);
        const [first, ...rest] = comics;
        const { context, page } = await openComic(browser, first, lang, size);
        const problems = await readCaptions(page, first);
        for (const comic of rest) {
          await openOver(page, comic);
          problems.push(...(await readCaptions(page, comic)));
        }
        expect(problems).toEqual([]);
        await context.close();
      });
}
