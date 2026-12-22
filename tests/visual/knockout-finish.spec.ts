import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import {
  KEEPER_KNOCKOUT,
  STORY_KNOCKOUTS,
} from "../../packages/shared/src/journey";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import {
  openHub,
  openLobby,
  openPlayModes,
  openWardrobe,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// Knockout finishes on the screens (docs/knockout-finishes.md): their slot
// in the Wardrobe, for those who won one, and the prize card of the chest
// that gives one. How they play is in tests/unit/knockout-finish.test.ts.
const SIZES = [
  { width: 667, height: 375, phone: true, island: false, lang: "vi" },
  { width: 667, height: 375, phone: true, island: false, lang: "es" },
  { width: 844, height: 390, phone: true, island: false, lang: "en" },
  { width: 852, height: 393, phone: true, island: true, lang: "en" },
  { width: 1440, height: 900, phone: false, island: false, lang: "en" },
] as const;
type Size = (typeof SIZES)[number];
const label = (s: Size) =>
  `${s.width}x${s.height}${s.island ? "-island" : ""}-${s.lang}`;

const problems = (page: Page, size: Size) =>
  layoutProblems(page, {
    inset: size.island ? ISLAND : undefined,
    phone: size.phone,
  });

/** Give the player these finishes (and wear one), in a language. */
const give = (page: Page, owned: string[], lang: Locale, worn?: string) =>
  page.addInitScript(
    ({ owned, lang, worn }) => {
      const w = window as any;
      w.__economyPatch = { owned };
      w.__raids = {
        clears: 0,
        totalClears: 0,
        highestPeril: 0,
        bestSeconds: null,
        titles: [],
        cosmetics: [],
        bosses: {},
        loadout: worn ? { knockout: worn } : {},
      };
      localStorage.setItem("ea-locale", lang);
    },
    { owned, lang, worn },
  );
/** Whether the prize card's finish has anything drawn just now. */
const painted = (page: Page) =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLCanvasElement>(".item-preview canvas"),
    ].some((c) => {
      if (!c.width || !c.height) return false;
      const { data } = c
        .getContext("2d")!
        .getImageData(0, 0, c.width, c.height);
      let solid = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 200) solid++;
      return solid > (c.width * c.height) / 25;
    }),
  );
const slot = '.fit-room [data-fit-slot="knockout"]';

for (const size of SIZES)
  test(`the Wardrobe shows and plays the finishes at ${label(size)}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const ids = STORY_KNOCKOUTS.map((i) => i.id);
      await give(page, ids, size.lang, ids[0]);
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);
      await openWardrobe(page);
      await page.click(slot);
      for (const id of ids) {
        const tile = page.locator(`.fit-room [data-ui-item="${id}"]`);
        await expect(tile).toBeVisible();
      }
      // Never sold: nothing sends you to the Shop for one.
      await expect(page.locator(".fit-room .fit-more")).toHaveCount(0);
      await page.click(`.fit-room [data-ui-item="${ids[1]}"]`);
      await expect(page.locator(".fit-live")).toHaveAttribute(
        "data-preview-action",
        "knockout",
      );
      await settle(page);
      await expectMarksWhole(page, `wardrobe-finish-${label(size)}`);
      await snap(page, info, `wardrobe-finish-${label(size)}`);
      expect(await problems(page, size)).toEqual([]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("no finish, no slot for one while Story mode is off", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await give(page, [], "en");
  await openLobby(page);
  await openWardrobe(page);
  await expect(page.locator('.fit-room [data-fit-slot="aura"]')).toHaveCount(1);
  await expect(page.locator(slot)).toHaveCount(0);
});

const EVERY_STAR = buildStoryState(
  { stages: [], claims: [] },
  [{ chapter: "c1", released: true }],
  STORY_CONTENT,
  STORY_CHAPTERS,
);
for (const size of SIZES)
  test(`the 24-star chest's card shows the finish at ${label(size)}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      await page.addInitScript(
        ({ state, lang }) => {
          (window as any).__story = state;
          localStorage.setItem("ea-locale", lang);
        },
        { state: EVERY_STAR, lang: size.lang },
      );
      const errors = await openHub(page);
      if (size.island) await setInsets(page, ISLAND);
      await openPlayModes(page);
      await page.locator('.play-modes [data-play="story"]').click();
      await page.click("[data-wm-trail]");
      await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
        timeout: 15000,
      });
      await page
        .locator('.wt-chest[data-wm-chest="24"]')
        .evaluate((e) => (e as HTMLElement).click());
      const card = page.locator(".wm-card.is-chest");
      const prize = card.locator(
        `[data-wm-item="${KEEPER_KNOCKOUT.cragmuff.id}"]`,
      );
      await expect(prize).toBeVisible();
      await settle(page);
      await expectMarksWhole(page, `finish-chest-${label(size)}`);
      expect(await problems(page, size)).toEqual([]);
      await snap(page, info, `finish-chest-${label(size)}`);
      await prize.click();
      await expect(page.locator(".item-preview")).toBeVisible();
      await settle(page);
      // It plays there: something is drawn within a loop of it.
      await expect.poll(() => painted(page), { intervals: [50] }).toBe(true);
      expect(await problems(page, size)).toEqual([]);
      await expectMarksWhole(page, `finish-prize-${label(size)}`);
      await snap(page, info, `finish-prize-${label(size)}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
