// The results of every kind of match (scripts/results-2-0/ends.ts), in the
// six languages, on small phones, with the Dynamic Island, on an iPad and
// on a desktop: every word whole, nothing over another, clear of the notch,
// the buttons a finger tall; and the same of Details, one tap away.
//
// Each end is played once and looked at in every size and language, so the
// spec stays short.
import { expect, test, type Page } from "@playwright/test";
import {
  ENDS,
  NO_INSET,
  SMALL,
  playOut,
  settled,
} from "../../scripts/results-2-0/ends";
import { snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { resultsProblems } from "./results-check";
import { ISLAND, setInsets, type Insets } from "./ui-measure";

const LANGS = ["en", "vi", "es", "zh-Hans", "ja", "ko"] as const;
type Lang = (typeof LANGS)[number];
interface Screen {
  width: number;
  height: number;
  inset: Insets;
}
const SCREENS: Screen[] = [
  { ...SMALL, inset: NO_INSET },
  // Safari's bars in sight.
  { width: 844, height: 340, inset: NO_INSET },
  { width: 844, height: 390, inset: NO_INSET },
  { width: 852, height: 393, inset: ISLAND },
  { width: 1180, height: 820, inset: NO_INSET },
  { width: 1440, height: 900, inset: NO_INSET },
];
const at = ({ width, height }: Screen) => `${width}x${height}`;

/** The client's own language switch, and the screen written again in it. */
async function speak(page: Page, lang: Lang) {
  await page.evaluate(async (lang) => {
    const { setLocale } = await import("/i18n-switch.ts");
    await setLocale(lang);
    (window as any).__push();
    await document.fonts.ready;
  }, lang);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.lang))
    .toBe(lang);
}
async function turnTo(page: Page, { width, height, inset }: Screen) {
  await page.setViewportSize({ width, height });
  await setInsets(page, inset);
}

for (const end of ENDS)
  test(`${end.name} fits in every language and size`, async ({
    browser,
  }, info) => {
    // Twice the slowest on CI: a Spire end's 72 looks took 3.7 minutes there,
    // and over 4 on a slower runner, every look clean (30 Dec 2026).
    test.setTimeout(450_000);
    const context = await browser.newContext({
        viewport: SMALL,
        isMobile: true,
        hasTouch: true,
      }),
      page = await context.newPage(),
      errors = await playOut(page, end, { inset: NO_INSET, lang: "en" });
    // Only a tap or a turned phone ends the show early.
    await expect(page.locator(".rx")).not.toHaveClass(/\bis-shown\b/);
    await settled(page);
    // Each language's fonts are there before its words are fitted, as in the
    // game, which starts in its language.
    for (const lang of LANGS) await speak(page, lang);
    const look = async (name: string, screen: Screen) => {
      await settled(page, 60);
      expect
        .soft(
          await resultsProblems(page, {
            inset: screen.inset,
            touch: true,
            // Safari's bars leave no room for them beside the XP.
            offers: end.name.startsWith("bot-loss") && screen.height >= 375,
            mayScroll: end.overfull,
          }),
          name,
        )
        .toEqual([]);
      // The words' own marks and fonts don't change with the screen.
      if (screen === SCREENS[0]) await expectMarksWhole(page, name);
      await snap(page, info, `results-${name}`);
    };
    for (const lang of LANGS) {
      await turnTo(page, SCREENS[0]);
      await speak(page, lang);
      for (const screen of SCREENS) {
        await turnTo(page, screen);
        const name = `${end.name}-${lang}-${at(screen)}`,
          more = page.locator("#result-details");
        await look(name, screen);
        if (!(await more.count())) continue;
        await more.tap();
        await expect(page.locator(".rx-sheet")).toBeVisible();
        await look(`${name}-details`, screen);
        await page.locator(".rx-sheet [data-ui-close]").tap();
        await expect(page.locator(".rx-sheet")).toHaveCount(0);
      }
    }
    expect(errors).toEqual([]);
    await context.close();
  });
