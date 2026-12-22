import { expect, test } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import {
  SEASON_THEMES,
  seasonTheme,
  type SeasonTheme,
} from "../../packages/shared/src/journey";
import { expectMarksWhole } from "./marks-cut";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { layoutProblems } from "./ui-measure";

// Each season's entrance and finale says what it shows (SEASON_THEMES'
// entranceText and victoryText). Its preview reads that line whole in every
// language on the smallest phone held sideways.
const SEASONS = ["2026-11", "2026-12", "2027-01", "2027-02"];

test("the four seasons below are the four themes", () => {
  expect(new Set(SEASONS.map(seasonTheme))).toEqual(
    new Set(Object.keys(SEASON_THEMES) as SeasonTheme[]),
  );
});

for (const lang of Object.keys(MESSAGES) as Locale[])
  test(`a season's entrance and finale read whole in ${lang} at 667x375`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      for (const season of SEASONS) {
        const theme = seasonTheme(season),
          page = await context.newPage();
        await skipTour(page);
        await page.addInitScript(
          ({ lang, season }) => {
            localStorage.setItem("ea-locale", lang);
            (window as any).__economyPatch = {
              journey: {
                xp: 62_000,
                recent: [],
                season: {
                  id: season,
                  xp: 14_600,
                  week: `${season}-02`,
                  goals: { play: 3, skills: 50, raids: 1, arcade: 0 },
                  completed: ["skills"],
                  tiers: 30,
                  tierXp: 1200,
                  itemTiers: [5, 12, 20, 30],
                },
                spark: { day: `${season}-04`, used: 0, limit: 500 },
                unlocked: [],
              },
            };
          },
          { lang, season },
        );
        const errors = await openLobby(page);
        await page.click("#lobby-journey");
        for (const kind of ["entrance", "victory"] as const) {
          const id = `season-${theme}-${kind}`,
            words = (MESSAGES[lang] as Record<string, string>)[
              `shop.reward.${id}.text`
            ];
          await page.locator(`[data-journey-item="${id}"]`).first().click();
          const preview = page.locator("[data-item-preview] .item-preview"),
            line = preview.getByText(words, { exact: true });
          await expect(line).toBeVisible();
          await settle(page);
          expect(
            await line.evaluate((e) => ({
              wide: e.scrollWidth - e.clientWidth,
              tall: e.scrollHeight - e.clientHeight,
            })),
            `${id}: cut`,
          ).toEqual({ wide: 0, tall: 0 });
          expect(await layoutProblems(page, { phone: true }), id).toEqual([]);
          await expectMarksWhole(page, `${id}-${lang}`);
          await snap(page, info, `${id}-${lang}`);
          await page.locator("[data-ip-close]").click();
          await expect(preview).toHaveCount(0);
        }
        expect(errors).toEqual([]);
        await page.close();
      }
    } finally {
      await context.close();
    }
  });
