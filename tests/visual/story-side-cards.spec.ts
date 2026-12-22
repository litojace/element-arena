import { expect, test } from "@playwright/test";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { openHub, openPlayModes, settle, skipTour, snap } from "./helpers";

// A side stage's card says the most of any: its mode, a rule in words, three
// goals and its first prize. On the smallest phone, in every language, all of
// it shows above PLAY without scrolling: chapter 5's in Spanish once hid its
// prize behind the button (22 Dec). A card that fails here is too tall for
// its words; docs/story-trail.md says where its text comes from.

const LANGS = ["en", "vi", "es", "zh-Hans", "ja", "ko"] as const;
const SIDES = STORY_CHAPTERS.flatMap((chapter) =>
  chapter.stages
    .filter((s) => s.trail === "side")
    .map((s) => ({ order: chapter.order, id: s.id })),
);
/** Everything won but the side stages: each is open, its prize still due. */
const STATE = (() => {
  const won = STORY_CHAPTERS.flatMap((c) => c.stages)
    .filter((s) => s.trail !== "side")
    .map((s) => ({
      id: s.id,
      stars: 7,
      bestSeconds: 60,
      clears: 1,
      encore: false,
    }));
  const state = buildStoryState(
    { stages: won, claims: won.map((s) => `stage:${s.id}`) },
    STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: true })),
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
  // Open all the same while the chapter before one is not in the catalog yet.
  return {
    ...state,
    chapters: state.chapters.map((c) => ({
      ...c,
      open: true,
      stages: c.stages.map((s) => ({ ...s, open: true })),
    })),
  };
})();

test.use({
  viewport: { width: 667, height: 375 },
  isMobile: true,
  hasTouch: true,
});

for (const lang of LANGS)
  test(`PLAY covers nothing on any side stage's card (${lang} at 667x375)`, async ({
    page,
  }, info) => {
    expect(SIDES.length).toBeGreaterThan(0);
    await skipTour(page);
    await page.addInitScript(
      ({ state, lang }) => {
        (window as any).__story = state;
        localStorage.setItem("ea-locale", lang);
        localStorage.setItem("ea-reduce-motion", "on");
      },
      { state: STATE, lang },
    );
    await openHub(page);
    await openPlayModes(page);
    await page.locator('.play-modes [data-play="story"]').click();
    const card = page.locator(".wm-card");
    for (const { order, id } of SIDES) {
      const trail = page.locator(".wt-view");
      if (await trail.count()) await page.locator("[data-wm-back]").click();
      await page.locator(`.wm-region[data-wm-region="${order}"]`).click();
      // The region already picked opens at once; another shows its card.
      if (!(await trail.count())) await page.locator("[data-wm-trail]").click();
      await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
        timeout: 15000,
      });
      await page.evaluate(() => document.fonts.ready);
      await page
        .locator(`.wt-view [data-wm-stop="${id}"]`)
        .evaluate((stop: HTMLElement) => stop.click());
      await expect(card.locator("[data-wm-play]")).toBeVisible();
      await settle(page);
      await snap(page, info, `story-side-card-${id}-${lang}`);
      const hidden = await card.evaluate(
        (e) => e.scrollHeight - e.clientHeight,
      );
      if (process.env.CARD_SIZES) console.log(`CARD ${lang} ${id} ${hidden}`);
      expect
        .soft(hidden, `${id}: px of its card under PLAY`)
        .toBeLessThanOrEqual(1);
    }
  });
