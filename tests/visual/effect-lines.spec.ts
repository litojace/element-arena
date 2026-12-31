import {
  expect,
  test,
  type Browser,
  type Page,
  type TestInfo,
} from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import {
  SEASON_THEMES,
  seasonTheme,
  STORY_ENTRANCE,
  type SeasonTheme,
} from "../../packages/shared/src/journey";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { comicsRead } from "./story-comics-read";
import { expectMarksWhole } from "./marks-cut";
import {
  openHub,
  openLobby,
  openPlayModes,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { layoutProblems } from "./ui-measure";

// An entrance or finale with a line of its own says what it shows. Its
// preview reads that line whole in every language on the smallest phone held
// sideways: each season's two (SEASON_THEMES' entranceText and victoryText),
// Meteor finale from the level road, Trail's End from the story's chest.
const SEASONS = ["2026-11", "2026-12", "2027-01", "2027-02"];
const LANGUAGES = Object.keys(MESSAGES) as Locale[];

/** The open preview shows this item's own line, whole; then it closes. */
async function expectLineWhole(
  page: Page,
  info: TestInfo,
  id: string,
  lang: Locale,
) {
  const words = (MESSAGES[lang] as Record<string, string>)[
      `shop.reward.${id}.text`
    ],
    preview = page.locator("[data-item-preview] .item-preview"),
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

/** Runs `look` in a small phone's browser window, always closing it. */
async function onSmallPhone(
  browser: Browser,
  look: (newPage: () => Promise<Page>) => Promise<void>,
) {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    await look(async () => {
      const page = await context.newPage();
      await skipTour(page);
      return page;
    });
  } finally {
    await context.close();
  }
}

/** The Lobby's Journey room in one season, in one language. */
async function openJourney(page: Page, lang: Locale, season: string) {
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
  return errors;
}

test("the four seasons below are the four themes", () => {
  expect(new Set(SEASONS.map(seasonTheme))).toEqual(
    new Set(Object.keys(SEASON_THEMES) as SeasonTheme[]),
  );
});

for (const lang of LANGUAGES) {
  test(`a season's entrance and finale read whole in ${lang} at 667x375`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    await onSmallPhone(browser, async (newPage) => {
      for (const season of SEASONS) {
        const page = await newPage(),
          errors = await openJourney(page, lang, season);
        for (const kind of ["entrance", "victory"] as const) {
          const id = `season-${seasonTheme(season)}-${kind}`;
          await page.locator(`[data-journey-item="${id}"]`).first().click();
          await expectLineWhole(page, info, id, lang);
        }
        expect(errors).toEqual([]);
        await page.close();
      }
    });
  });

  test(`Meteor finale's line reads whole in ${lang} at 667x375`, async ({
    browser,
  }, info) => {
    await onSmallPhone(browser, async (newPage) => {
      const page = await newPage(),
        errors = await openJourney(page, lang, SEASONS[0]),
        id = "meteor-finale";
      await page.click('[data-ui-jtab="levels"]');
      await page.locator(`[data-journey-item="${id}"]`).first().click();
      await expectLineWhole(page, info, id, lang);
      expect(errors).toEqual([]);
    });
  });

  test(`Trail's End entrance's line reads whole in ${lang} at 667x375`, async ({
    browser,
  }, info) => {
    await onSmallPhone(browser, async (newPage) => {
      const page = await newPage();
      await page.addInitScript(
        ({ state, lang }) => {
          (window as any).__story = state;
          localStorage.setItem("ea-locale", lang);
        },
        { state: TRAIL_STATE, lang },
      );
      // (None opens itself over the chest.)
      await comicsRead(page);
      const errors = await openHub(page);
      await openPlayModes(page);
      await page.locator('.play-modes [data-play="story"]').click();
      await page.click("[data-wm-trail]");
      await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
        timeout: 15_000,
      });
      await page
        .locator('.wt-chest[data-wm-chest="24"]')
        .evaluate((e) => (e as HTMLElement).click());
      await page.locator(`[data-wm-item="${STORY_ENTRANCE.id}"]`).click();
      await expectLineWhole(page, info, STORY_ENTRANCE.id, lang);
      expect(errors).toEqual([]);
    });
  });
}

/** Chapter 1 open on its trail, with its first stage won. */
const TRAIL_STATE = buildStoryState(
  {
    stages: [
      { id: "c1-t1", stars: 7, bestSeconds: 61, clears: 2, encore: false },
    ],
    claims: ["stage:c1-t1"],
  },
  [{ chapter: "c1", released: true }],
  STORY_CONTENT,
  STORY_CHAPTERS,
);
