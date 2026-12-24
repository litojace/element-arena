import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { openLobby, skipTour } from "./helpers";
import { captionProblems } from "./caption-contrast";
import { comicsByChapter } from "./comic-reading";

// Every chapter's captions can be read on their backdrops (owner, 22 Dec:
// ink words on Coilworks' night sky couldn't). A comic in the list
// (story/comic/comics.ts) is checked here with no line to add: each caption,
// in the two longest languages, on the smallest phone and on a desktop. A
// caption on a dark place needs its backdrop's `light` (backdrops/backdrop.ts).
const LANGS: Locale[] = ["vi", "es"];
const SIZES = [
  { width: 667, height: 375, phone: true },
  { width: 1440, height: 900, phone: false },
] as const;

const captionsOf = (comic: Comic) =>
  comic.pages.flatMap((page) => page.panels.flatMap((p) => p.caption ?? []));

/** Read `comic` to its end, taking its `reply`th reply, checking captions. */
async function readCaptions(
  page: Page,
  comic: Comic,
  reply: number,
  seen: Set<string>,
) {
  const problems: string[] = [];
  await page.evaluate((id) => {
    const w = window as unknown as {
      __storyComic: { open(id: string): Promise<unknown> };
    };
    void w.__storyComic.open(id);
  }, comic.id);
  const open = page.locator(".story-comic:not(.is-closing)");
  await expect(open).toBeVisible({ timeout: 30_000 });
  const at = async () =>
    (await open.count())
      ? `${await open.getAttribute("data-page")}/${await open.getAttribute("data-shown")}`
      : "closed";
  for (let here = await at(); here !== "closed"; here = await at()) {
    const [id, shown] = here.split("/");
    const panel = comic.pages.find((p) => p.id === id)!.panels[+shown - 1];
    if (panel.caption && !seen.has(panel.caption)) {
      seen.add(panel.caption);
      problems.push(...(await captionProblems(page, `${comic.id} ${here}`)));
    }
    // The first tap may only finish the panel's motion.
    await expect(async () => {
      const replies = open.locator(".sc-reply");
      const n = await replies.count();
      if (n) await replies.nth(Math.min(reply, n - 1)).click();
      else if (await open.count()) await open.locator(".sc-next").click();
      expect(await at()).not.toBe(here);
    }).toPass({ timeout: 10_000 });
  }
  await expect(page.locator(".story-comic")).toHaveCount(0);
  return problems;
}

for (const [chapter, comics] of comicsByChapter())
  for (const size of SIZES)
    for (const lang of LANGS)
      test(`${chapter}'s captions read on their backdrops (${lang}, ${size.width}x${size.height})`, async ({
        browser,
      }) => {
        test.setTimeout(300_000);
        const context = await browser.newContext({
          viewport: { width: size.width, height: size.height },
          isMobile: size.phone,
          hasTouch: size.phone,
        });
        const page = await context.newPage();
        await skipTour(page);
        await page.addInitScript(
          (id) => localStorage.setItem("ea-locale", id),
          lang,
        );
        await openLobby(page);
        const problems: string[] = [];
        for (const comic of comics) {
          const captions = captionsOf(comic);
          const seen = new Set<string>();
          const replies = Math.max(
            1,
            ...comic.pages.map((p) => p.replies?.length ?? 1),
          );
          // Again with another reply only for a caption not reached yet.
          for (let r = 0; r < replies && seen.size < captions.length; r++)
            problems.push(...(await readCaptions(page, comic, r, seen)));
          expect([...seen].sort(), `${comic.id}: captions reached`).toEqual(
            [...captions].sort(),
          );
        }
        expect(problems).toEqual([]);
        await context.close();
      });
