import { expect, test } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { settle, snap } from "./helpers";
import { goToTrail, openWorld } from "./story-trails-open";

// A side stage's card says the most of any: its mode, a rule in words, three
// goals and its first prize. On the smallest phone, in every language, all of
// it shows above PLAY without scrolling: chapter 5's in Spanish once hid its
// prize behind the button (22 Dec).

const LANGS = ["en", "vi", "es", "zh-Hans", "ja", "ko"] as const;
const SIDES = STORY_CHAPTERS.flatMap((chapter) =>
  chapter.stages
    .filter((s) => s.trail === "side")
    .map((s) => ({ order: chapter.order, id: s.id })),
);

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
    await openWorld(page, lang);
    const card = page.locator(".wm-card");
    for (const { order, id } of SIDES) {
      await goToTrail(page, order);
      await page
        .locator(`.wt-view [data-wm-stop="${id}"]`)
        .evaluate((stop: HTMLElement) => stop.click());
      await expect(card.locator("[data-wm-play]")).toBeVisible();
      await settle(page);
      await snap(page, info, `story-side-card-${id}-${lang}`);
      const hidden = await card.evaluate(
        (e) => e.scrollHeight - e.clientHeight,
      );
      expect
        .soft(hidden, `${id}: px of its card under PLAY`)
        .toBeLessThanOrEqual(1);
    }
  });
