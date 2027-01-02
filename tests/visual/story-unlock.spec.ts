import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { keeperStageOf } from "../../packages/shared/src/story/keeper-stages";
import {
  openHub,
  openPlaza,
  resultsTakePresses,
  settle,
  snap,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ACCOUNT, gainLevel, playerAt } from "./player-level";
import { filmComes, skipFilm } from "./premiere-skip";
import {
  finish,
  playFromMap,
  SAVED,
  start,
  tell,
  won,
  type Size as Screen,
} from "./story-from-map";
import { alreadyTold, storyAfter, storyIs } from "./story-told";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The story opens at level 2, with the first win (feature-unlocks.ts). Its
// film says so, never the "Unlocked" sheet; and what its own XP opens waits
// until the player leaves it, on one sheet (lobby/openings.ts).
type Size = Screen & { phone: boolean };
const SMALL: Size = { name: "667x375", width: 667, height: 375, phone: true };
const RUNS: { size: Size; lang: Locale }[] = [
  ...(["en", "es", "vi", "zh-Hans", "ja", "ko"] as const).map((lang) => ({
    size: SMALL,
    lang,
  })),
  {
    size: { name: "844x390", width: 844, height: 390, phone: true },
    lang: "en",
  },
  {
    size: {
      name: "852x393-island",
      width: 852,
      height: 393,
      phone: true,
      inset: ISLAND,
    },
    lang: "en",
  },
  {
    size: { name: "1440x900", width: 1440, height: 900, phone: false },
    lang: "en",
  },
];

/** Their first match is behind them: PLAY shows the modes, and Getting started
 *  its second step. */
const firstMatchBehind = (page: Page) =>
  page.addInitScript((account) => {
    localStorage.setItem(
      `arena-guide:${account}`,
      JSON.stringify({ done: { bot: true }, started: true, steps: 4 }),
    );
  }, ACCOUNT);
const sheetOf = (page: Page) => page.locator("[data-ui-confirm] .ui-modal");
/** What several things opened at once stand in. */
const rowsOf = (page: Page) => sheetOf(page).locator(".unlock-list li");

for (const { size, lang } of RUNS)
  test.describe(`${size.name} in ${lang}`, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    test("all a chapter's levels opened stands on one sheet", async ({
      page,
    }, info) => {
      await playerAt(page, 6, { matches: 3, seen: 2 });
      await page.addInitScript(
        ([l, account]) => {
          localStorage.setItem("ea-locale", l);
          // (Told before that no boss was open.)
          localStorage.setItem(`arena-raids-open:${account}`, "[]");
        },
        [lang, ACCOUNT],
      );
      const errors = await openHub(page);
      if (size.inset) await setInsets(page, size.inset);
      await expect(sheetOf(page)).toBeVisible({ timeout: 20_000 });
      await settle(page);
      // Missions, the Spire, the Plaza, the Shop, Ranks and Cragmuff: nothing
      // comes next.
      await expect(rowsOf(page)).toHaveCount(6);
      await expect(sheetOf(page).locator("button")).toHaveCount(1);
      expect(await layoutProblems(page, size)).toEqual([]);
      await expectMarksWhole(page, `the unlock sheet ${size.name} ${lang}`);
      await snap(page, info, `unlock-sheet-all-${size.name}-${lang}`);
      expect(errors).toEqual([]);
    });

    test("one thing opened has the sheet to itself", async ({ page }, info) => {
      await playerAt(page, 4, { matches: 3, seen: 3 });
      await page.addInitScript((l) => {
        localStorage.setItem("ea-locale", l);
      }, lang);
      const errors = await openHub(page);
      if (size.inset) await setInsets(page, size.inset);
      await expect(sheetOf(page).locator("button")).toHaveCount(2);
      await settle(page);
      expect(await layoutProblems(page, size)).toEqual([]);
      await expectMarksWhole(page, `the one-thing sheet ${size.name} ${lang}`);
      await snap(page, info, `unlock-sheet-one-${size.name}-${lang}`);
      expect(errors).toEqual([]);
    });

    test("Getting started points at the story's first stage", async ({
      page,
    }, info) => {
      await playerAt(page, 2, { matches: 2, seen: 2 });
      await storyIs(page, storyAfter(0));
      await firstMatchBehind(page);
      await page.addInitScript((l) => {
        localStorage.setItem("ea-locale", l);
      }, lang);
      const errors = await openHub(page);
      if (size.inset) await setInsets(page, size.inset);
      const title = MESSAGES[lang]["welcome.guide.story.title"];
      const card = page.locator("#lobby-guide");
      await expect(card).toContainText(title);
      await settle(page);
      expect(await layoutProblems(page, size)).toEqual([]);
      await expectMarksWhole(page, `the guide's card ${size.name} ${lang}`);
      await snap(page, info, `guide-story-card-${size.name}-${lang}`);
      await card.click();
      const step = page.locator("[data-guide] .guide-step.is-next");
      await expect(step).toContainText(title);
      await settle(page);
      expect(await layoutProblems(page, size)).toEqual([]);
      await expectMarksWhole(page, `the guide's sheet ${size.name} ${lang}`);
      await snap(page, info, `guide-story-sheet-${size.name}-${lang}`);
      await step.locator("[data-guide-go]").click();
      await expect(page.locator(".wm-screen")).toBeVisible({ timeout: 30_000 });
      expect(errors).toEqual([]);
    });
  });

test.describe("the story's film", () => {
  test.use({
    viewport: { width: SMALL.width, height: SMALL.height },
    isMobile: true,
    hasTouch: true,
  });
  const film = (page: Page) => page.locator(".story-comic.is-premiere");

  test("comes at level 2 in the sheet's place, and again if the game closed in the middle", async ({
    page,
  }) => {
    await playerAt(page, 2, { matches: 2, seen: 2 });
    await alreadyTold(page, {});
    await storyIs(page, storyAfter(0));
    const errors = await openHub(page);
    await filmComes(page);
    await expect(sheetOf(page)).toHaveCount(0);

    // Closed in the middle: nothing of it is lost.
    await openHub(page);
    await filmComes(page);
    await skipFilm(page);
    await page.locator('[data-premiere="back"]').click();
    await expect(film(page)).toHaveCount(0);

    // Seen to its end: never by itself again.
    await openHub(page);
    await page.waitForTimeout(8000);
    await expect(film(page)).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("waits for the tour's answer, and then for the next visit", async ({
    page,
  }) => {
    await playerAt(page, 2, { matches: 2, seen: 2 });
    await alreadyTold(page, {});
    await storyIs(page, storyAfter(0));
    await page.addInitScript((account) => {
      // (A browser that hasn't shown the tour, on a slow line.)
      localStorage.removeItem(`arena-tour:${account}`);
      const w = window as any;
      w.__tourAnswers = new Promise((answer) => (w.__answerTour = answer));
    }, ACCOUNT);
    const errors = await openHub(page);
    await page.waitForTimeout(8000);
    await expect(film(page)).toHaveCount(0);
    await page.evaluate(() => (window as any).__answerTour());
    await expect(page.locator(".tour-bubble")).toBeVisible();
    await page.locator("[data-tour=skip]").click();
    await page.waitForTimeout(8000);
    await expect(film(page)).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});

test("levels gained in the story wait until the player leaves it", async ({
  page,
}) => {
  await playerAt(page, 2, { matches: 2, seen: 2 });
  await firstMatchBehind(page);
  const errors = await start(page, SMALL);
  await playFromMap(page);
  // The stage's XP, and as good as a chapter's with it.
  await gainLevel(page, 6);
  await finish(page);
  // (Any frame with a sheet in it, however short.)
  await page.evaluate(() => {
    const w = window as any;
    w.__sheets = 0;
    const look = () => {
      if (document.querySelector("[data-ui-confirm] .ui-modal")) w.__sheets++;
      requestAnimationFrame(look);
    };
    look();
  });
  const sheets = () => page.evaluate(() => (window as any).__sheets);
  await page.evaluate((saved) => ((window as any).__story = saved), SAVED);
  await tell(page, won("c1-t4", "saved"));
  await resultsTakePresses(page);
  await page.locator("#story-continue").click();
  const map = page.locator(".wm-screen");
  await expect(map.locator('[data-wm-place="trail"]')).toBeVisible();
  await page.waitForTimeout(2000);
  expect(await sheets()).toBe(0);
  // Out to the world, to PLAY, and to the Lobby: now, all in one.
  await map.locator("[data-wm-back]").click();
  await map.locator("[data-wm-leave]").click();
  await expect(page.locator(".play-modes")).toBeVisible();
  await page.waitForTimeout(600);
  expect(await sheets()).toBe(0);
  await page.keyboard.press("Escape");
  await expect(rowsOf(page)).toHaveCount(6);
  await sheetOf(page).locator("[data-ui-confirm-ok]").click();
  await expect(sheetOf(page)).toHaveCount(0);
  await page.waitForTimeout(1500);
  await expect(sheetOf(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("Getting started's boss waits for the story's level, then leads to the next stage on the way to it", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: SMALL.width, height: SMALL.height });
  await playerAt(page, 1, { matches: 1, seen: 1 });
  await alreadyTold(page, { premiere: true, quip: true });
  await storyIs(page, storyAfter(2));
  await firstMatchBehind(page);
  const errors = await openHub(page);
  const boss = page.locator("[data-guide] .guide-step").nth(2);
  await page.locator("#lobby-guide").click();
  // Not the raids' level, which comes later.
  await expect(boss).toContainText("Lv 2");
  await snap(page, info, "guide-boss-level-1");
  await page.keyboard.press("Escape");
  await gainLevel(page, 2);
  await page.locator("#lobby-guide").click();
  await snap(page, info, "guide-boss-level-2");
  await boss.locator("[data-guide-go]").click();
  await expect(page.locator('[data-wm-place="trail"]')).toHaveAttribute(
    "data-trail-chapter",
    "c1",
    { timeout: 30_000 },
  );
  // Two stages are won, so the boss's is still shut: what comes next is picked.
  await expect(
    page.locator(`[data-wm-stop="${keeperStageOf(RAID_BOSS_ORDER[0])}"]`),
  ).toHaveClass(/is-locked/);
  const picked = page.locator("[data-wm-stop].is-picked");
  await expect(picked).toHaveCount(1);
  await expect(picked).not.toHaveClass(/is-locked/);
  expect(errors).toEqual([]);
});

test("the Plaza's gate opens the story's map from the level the Plaza opens at", async ({
  page,
}) => {
  await page.setViewportSize({ width: SMALL.width, height: SMALL.height });
  await playerAt(page, 4, { matches: 6, seen: 4 });
  await alreadyTold(page, { premiere: true });
  await storyIs(page, storyAfter(0));
  const errors = await openPlaza(page);
  await page.evaluate(() => (window as any).__plazaPosition(1350, 1600));
  const button = page.locator("#pz-interact");
  await expect(button).toHaveAttribute("data-id", "story", { timeout: 20_000 });
  await button.click();
  await expect(page.locator(".wm-screen")).toBeVisible({ timeout: 30_000 });
  expect(errors).toEqual([]);
});
