import { expect, test, type Page } from "@playwright/test";
import { LOCALES } from "../../apps/client/src/i18n/all";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { bandOf, captionStyled, onPhoto } from "./caption-band";
import { comicsByChapter, openComic, openOver } from "./comic-reading";
import { ISLAND } from "./ui-measure";

// Every chapter's captions are cream with an ink edge, in the middle of their
// panel's top, and the panel leaves them room there (owner, 25 Dec): no face,
// hat, bubble, name, lettered sound, moon or idol in that band while the page
// plays (caption-band.ts says how much). A comic in the list
// (story/comic/comics.ts) is checked here with no line to add: each caption,
// in all six languages (their lines break in other places), on two phones and
// a desktop. A page that fails moves its camera, its figures or its bubbles,
// never its caption.
const SIZES = [
  { width: 667, height: 375, phone: true },
  { width: 852, height: 393, phone: true, inset: ISLAND },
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

/** What the test says of a thing in the band. */
const named = (
  where: string,
  { what, lines }: { what: string; lines: number },
) => `${where}: ${what} (${lines.toFixed(2)} lines)`;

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
      const where = `${comic.id} ${here}`;
      // The one exception (owner, 25 Dec: "giữ lề ảnh"): a photo's words are
      // on its white margin, in ink, as on any print.
      if (!(await onPhoto(page))) {
        if (!(await captionStyled(page)))
          problems.push(`${where}: not cream with an ink edge`);
        for (const thing of await bandOf(page))
          problems.push(named(where, thing));
      }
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
      test(`${chapter}'s captions have their band to themselves (${lang}, ${size.width}x${size.height})`, async ({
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
