import { expect, type Page } from "@playwright/test";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { openHub, openPlayModes, skipTour } from "./helpers";
import { comicsRead } from "./story-comics-read";

// Every chapter's trail, open to walk, for the specs that look at all of
// them (story-side-cards.spec.ts, story-trail.spec.ts).

/** Everything won but the side stages: each is open, its prize still due. */
const ALL_OPEN = (() => {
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

/** The story's world map, every chapter open, still (Reduce motion) unless a
 *  test is about what moves. */
export async function openWorld(page: Page, lang = "en", still = true) {
  await skipTour(page);
  await page.addInitScript(
    ({ state, lang, still }) => {
      (window as any).__story = state;
      localStorage.setItem("ea-locale", lang);
      if (still) localStorage.setItem("ea-reduce-motion", "on");
    },
    { state: ALL_OPEN, lang, still },
  );
  // None opens itself over the trail.
  await comicsRead(page);
  await openHub(page);
  await openPlayModes(page);
  await page.locator('.play-modes [data-play="story"]').click();
}

/** From the world map or another trail, a chapter's trail, settled. */
export async function goToTrail(page: Page, order: number) {
  const trail = page.locator(".wt-view");
  if (await trail.count()) await page.locator("[data-wm-back]").click();
  const land = page.locator(`.wm-region[data-wm-region="${order}"]`);
  // The region already picked flies off at once; another shows its card.
  const picked = await land.evaluate((r) => r.classList.contains("is-picked"));
  await land.click();
  if (!picked) await page.locator("[data-wm-trail]").click();
  await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
    timeout: 15000,
  });
  await page.evaluate(() => document.fonts.ready);
}

/** The world layer's x offset, from its transform. */
export const trailOffset = (page: Page) =>
  page
    .locator(".wt-world")
    .evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m41);

/**
 * Wait until the trail has stopped: the same offset at three readings, two
 * frames apart or more. A glide or a drag's coast moves only when a frame is
 * drawn, and a slow CI renderer can draw none for longer than any fixed wait
 * (22 Dec: measured 4,182 px short of the end, 700 ms after the End key).
 */
export async function trailStopped(page: Page) {
  let last = NaN;
  let same = 0;
  await expect
    .poll(
      async () => {
        await page.evaluate(
          () =>
            new Promise<void>((done) =>
              requestAnimationFrame(() => requestAnimationFrame(() => done())),
            ),
        );
        const now = await trailOffset(page);
        same = now === last ? same + 1 : 0;
        last = now;
        return same;
      },
      { message: "the trail stops moving", timeout: 20_000 },
    )
    .toBeGreaterThanOrEqual(2);
}
