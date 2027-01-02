import { expect, test, type Page } from "@playwright/test";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { ComicPage } from "../../apps/client/src/story/comic/comic-types";
import { openComic, showWholePage, type Size } from "./comic-reading";

/*
 * Who stands in a page with moving water is there, water or not. (A clip of
 * ch2.idol's `my-waves` went out with nobody in it, 1 Jan: its cast had not
 * painted, which only the console said. A page without its cast still has its
 * waves and its words, so no check of those sees it.)
 */

const SIZES: Size[] = [
  { width: 852, height: 393, phone: true },
  { width: 667, height: 375, phone: true },
];
const watery = ({ panels }: ComicPage) => panels.some(({ waters }) => waters);
const WATERY = COMICS.filter(({ pages }) => pages.some(watery));

const pageShown = (page: Page) =>
  page.locator(".story-comic").getAttribute("data-page");

/** Read on to `id`, each page finished first; a question gets its first answer. */
async function readTo(page: Page, id: string) {
  for (let taps = 0; (await pageShown(page)) !== id; taps++) {
    if (taps > 200)
      throw new Error(`no way to ${id} from ${await pageShown(page)}`);
    await showWholePage(page);
    const answers = page.locator(".story-comic .sc-reply");
    const on = (await answers.count())
      ? answers.first()
      : page.locator(".story-comic .sc-next");
    await on.click();
  }
}

/** Who is missing from the page shown, or stands outside its panel: each
 *  panel's figures by their place in its cast. */
const missing = (page: Page, cast: string[][]) =>
  page.evaluate((cast) => {
    const panels = document.querySelectorAll(
      ".story-comic .sc-page.is-current .sc-panel",
    );
    return cast.flatMap((names, p) =>
      names.flatMap((who, i) => {
        const figure = panels[p]?.querySelector(`.sc-actor[data-actor="${i}"]`);
        if (!figure) return [`${who} isn't in panel ${p + 1}`];
        const frame = panels[p].getBoundingClientRect();
        const { left, right, width, height } = figure.getBoundingClientRect();
        const middle = (left + right) / 2;
        const inside = middle > frame.left && middle < frame.right;
        return width && height && inside
          ? []
          : [`${who} is outside panel ${p + 1}`];
      }),
    );
  }, cast);

for (const size of SIZES)
  for (const comic of WATERY)
    test(`everybody is there where the water moves: ${comic.id} at ${size.width}x${size.height}`, async ({
      browser,
    }) => {
      const { context, page, errors } = await openComic(
        browser,
        comic.id,
        "en",
        size,
      );
      for (const { id, panels } of comic.pages.filter(watery)) {
        await readTo(page, id);
        await showWholePage(page);
        const cast = panels.map(({ actors }) => actors.map(({ who }) => who));
        expect(await missing(page, cast), `${comic.id} ${id}`).toEqual([]);
      }
      expect(errors).toEqual([]);
      await context.close();
    });
