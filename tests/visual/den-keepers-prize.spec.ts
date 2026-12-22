import { expect, test } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { inDen, label, openAt, SIZES } from "./den-keepers-stage";
import { openHub, openPlayModes, settle, skipTour, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";

// Whose small Keepers are home (docs/den-keepers.md): the den sheet's row
// that calls them in, and the stage's card that says who moves in.

for (const [size, lang] of [
  [SIZES[0], "vi"],
  [SIZES[0], "es"],
  [SIZES[2], "en"],
  [SIZES[3], "en"],
] as const)
  test(`the den sheet sends one out and calls it home (${lang}, ${label(size)})`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await openAt(
      browser,
      size,
      {
        friends: ["grumblecrag", "tidewyrm", "prismatail"],
        home: ["grumblecrag"],
        waiting: ["prismatail"],
      },
      lang,
    );
    try {
      await expect.poll(() => inDen(page)).toEqual(["grumblecrag"]);
      await page.locator("#hub-den").click();
      const chips = page.locator("#den-picker [data-den-keeper]");
      await expect(chips).toHaveCount(7);
      await settle(page);
      const boxes = await chips.evaluateAll((all) =>
        all.map((e) => {
          const r = e.getBoundingClientRect();
          return {
            top: Math.round(r.top),
            w: Math.round(r.width),
            h: r.height,
          };
        }),
      );
      expect(new Set(boxes.map((b) => b.top)).size, "one row").toBe(1);
      expect(new Set(boxes.map((b) => b.w)).size, "one width").toBe(1);
      expect(boxes[0].w).toBeGreaterThanOrEqual(44);
      expect(boxes[0].h).toBeGreaterThanOrEqual(44);
      await expectMarksWhole(page, `den-keepers-sheet-${lang}`);
      await snap(page, info, `den-keepers-sheet-${lang}-${label(size)}`);
      const chip = (id: string) => page.locator(`[data-den-keeper="${id}"]`);
      // The game's news badge is on the one who waits, until a choice.
      const fresh = page.locator("#den-picker .dk-pick .lobby-badge:visible");
      await expect(fresh).toHaveCount(1);
      await expect(chip("prismatail").locator(".lobby-badge")).toBeVisible();
      await expect(chip("tidewyrm")).toHaveAttribute("aria-pressed", "false");
      await chip("tidewyrm").click();
      await expect(chip("tidewyrm")).toHaveAttribute("aria-pressed", "true");
      await expect.poll(() => inDen(page)).toEqual(["grumblecrag", "tidewyrm"]);
      await expect(fresh).toHaveCount(0);
      await chip("grumblecrag").click();
      await expect.poll(() => inDen(page)).toEqual(["tidewyrm"]);
      // One you haven't befriended says how, and asks the server nothing.
      await chip("somnara").click();
      await expect(page.locator("#toast")).toContainText("Snoozaku");
      expect(await page.evaluate(() => (window as any).__keeperCalls)).toEqual([
        "tidewyrm:home",
        "grumblecrag:out",
      ]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The Keeper stage's card on the trail: the Keeper it brings to your den
// sits beside its title, and PLAY stays on the screen.
const AT_THE_KEEPER = buildStoryState(
  {
    stages: STORY_CHAPTERS[0].stages
      .filter((s) => s.id !== STORY_CHAPTERS[0].finale)
      .map((s) => ({
        id: s.id,
        stars: 7,
        bestSeconds: 61,
        clears: 1,
        encore: false,
      })),
    claims: [],
  },
  [{ chapter: "c1", released: true }],
  STORY_CONTENT,
  STORY_CHAPTERS,
);
for (const lang of ["vi", "es"] as const)
  test(`the Keeper stage's card shows who moves in, with PLAY in sight (${lang}, 667x375)`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      await page.addInitScript(
        ({ state, lang }) => {
          (window as any).__story = state;
          localStorage.setItem("ea-locale", lang);
        },
        { state: AT_THE_KEEPER, lang },
      );
      const errors = await openHub(page);
      await openPlayModes(page);
      await page.locator('.play-modes [data-play="story"]').click();
      await page.click("[data-wm-trail]");
      await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
        timeout: 15000,
      });
      await page
        .locator('.wt-view [data-wm-stop="c1-t8"]')
        .evaluate((e) => (e as HTMLElement).click());
      const prize = page.locator('.wm-card [data-wm-keeper="grumblecrag"]');
      await expect(prize).toBeVisible();
      await settle(page);
      const fit = await page.evaluate(() => {
        const r = (s: string) =>
          document.querySelector(`.wm-card ${s}`)!.getBoundingClientRect();
        const play = r("[data-wm-play]"),
          keeper = r("[data-wm-keeper]"),
          title = r(".wm-prize.is-title");
        return {
          play: play.bottom <= innerHeight,
          beside: keeper.left >= title.right && keeper.top < title.bottom,
          inCard:
            keeper.right <=
            document.querySelector(".wm-card")!.getBoundingClientRect().right,
          finger: Math.min(keeper.width, keeper.height) >= 44,
        };
      });
      await expectMarksWhole(page, `den-keeper-card-${lang}`);
      await snap(page, info, `den-keeper-card-${lang}-667x375`);
      expect(fit).toEqual({
        play: true,
        beside: true,
        inCard: true,
        finger: true,
      });
      await prize.click();
      await expect(page.locator(".item-preview .ip-name")).toHaveText(
        "Cragmuff",
      );
      await settle(page);
      await snap(page, info, `den-keeper-preview-${lang}-667x375`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
