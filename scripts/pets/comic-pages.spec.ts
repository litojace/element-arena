import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import {
  openComic,
  showWholePage,
  stepOnce,
} from "../../tests/visual/comic-reading";
import { VILLAGER_PAGES } from "./redesign/villager-pages";

/*
 * Every story page with a villager on it, whole and still, in one drawing of
 * the pets, to compare who touches or holds what (design review, not a check):
 *
 *   PETS_CAST=new PETS_OUT=<folder> npx playwright test \
 *     --config scripts/pets/playwright.config.ts -g "comic pages of ch3"
 *
 * Pictures: <folder>/<comic>-<page number>.png. PETS_CAST=classic: version 1's;
 * the new ones otherwise. PETS_SIZE=667x375: another screen (1280 and wider: a
 * desktop).
 */
const OUT =
  process.env.PETS_OUT ?? join(process.cwd(), "test-results/pets-comics");
/** Run in the page before the game's own code (harness/pet-redesign.ts). */
const IN_DRAWING = {
  new: () => void ((window as { __petCast?: string }).__petCast = "new"),
  classic: () =>
    void ((window as { __petCast?: string }).__petCast = "classic"),
};
const CAST = process.env.PETS_CAST === "classic" ? "classic" : "new";
const [width, height] = (process.env.PETS_SIZE ?? "844x390")
  .split("x")
  .map(Number) as [number, number];
const SCREEN = { width, height, phone: width < 1280 };

for (const comic of new Set(VILLAGER_PAGES.map((p) => p.comic)))
  test(`comic pages of ${comic.id}`, async ({ browser }) => {
    const pages = VILLAGER_PAGES.filter((p) => p.comic === comic);
    // Only its pages with villagers, none waiting for a reply.
    const shown = {
      ...comic,
      pages: pages.map(({ page }) => ({
        ...page,
        after: undefined,
        replies: undefined,
      })),
    };
    const { page, context } = await openComic(browser, shown, "en", SCREEN, {
      musicOff: true,
      saved: { "ea-reduce-motion": "on" },
      before: IN_DRAWING[CAST],
    });
    mkdirSync(OUT, { recursive: true });
    for (const [i, { number }] of pages.entries()) {
      if (i)
        await stepOnce(page, () =>
          page.locator(".story-comic .sc-next").click(),
        );
      await showWholePage(page);
      await page.screenshot({ path: join(OUT, `${comic.id}-${number}.png`) });
    }
    await context.close();
  });
