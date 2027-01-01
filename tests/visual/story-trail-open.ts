import { expect, type Page } from "@playwright/test";
import type { StoryState } from "../../packages/shared/src/story/progress";
import { openHub, openPlayModes, skipTour } from "./helpers";
import { comicsReadByDefault } from "./story-comics-read";
import { setInsets, type Insets } from "./ui-measure";

interface MapOptions {
  inset?: Insets;
  /** Before the map draws a word. */
  ready?: () => Promise<void>;
  /** Reduce motion, on unless a test is about what moves. */
  still?: boolean;
}

/** The world map as `state` has it, still (Reduce motion) unless asked, its
 *  comics read unless the spec has said otherwise (`comicsRead`). */
export async function openStoryMap(
  page: Page,
  lang: string,
  state: StoryState,
  { inset, ready = async () => {}, still = true }: MapOptions = {},
) {
  await skipTour(page);
  await comicsReadByDefault(page);
  await page.addInitScript(
    ({ state, lang, still }) => {
      (window as any).__story = state;
      localStorage.setItem("ea-locale", lang);
      if (still) localStorage.setItem("ea-reduce-motion", "on");
    },
    { state, lang, still },
  );
  const errors = await openHub(page);
  await ready();
  if (inset) await setInsets(page, inset);
  await openPlayModes(page);
  await page.locator('.play-modes [data-play="story"]').click();
  await expect(page.locator(".wm-screen .wm-region").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  return errors;
}

/** A chapter's trail on the world map, as `state` has it: the one the map
 *  opens on, or `region`'s (its chapter's order). */
export async function openTrail(
  page: Page,
  lang: string,
  state: StoryState,
  { region, ...options }: MapOptions & { region?: number } = {},
) {
  await openStoryMap(page, lang, state, options);
  // Tapping the region already picked opens its trail.
  if (region)
    await page
      .locator(`[data-wm-region="${region}"]:not(.is-picked)`)
      .evaluateAll((e) => (e as HTMLElement[]).forEach((r) => r.click()));
  await page.click("[data-wm-trail]");
  await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
    timeout: 15_000,
  });
  await page.evaluate(() => document.fonts.ready);
}

/** Picks a stage's stop, whole in view: its card opens. */
export async function pickStop(page: Page, stageId: string) {
  const stop = page.locator(`.wt-view [data-wm-stop="${stageId}"]`);
  await stop.evaluate((e: HTMLElement) => e.click());
  // Bring it into view as Tab does (trail-mount.ts, onFocus): at
  // once with Reduce motion on, and with no wheel event to lose on
  // a busy machine.
  await stop.evaluate((e: HTMLElement) => {
    e.blur();
    e.focus({ preventScroll: true });
    e.blur();
  });
  // Whole, to a hundredth: a stop whole on screen can measure 0.9999999.
  await expect(stop).toBeInViewport({ ratio: 0.99 });
  return stop;
}
