/**
 * What makes a shot come out the same each time it is filmed: its chances
 * come from a seed, and its clock stops at a set time instead of at whatever
 * time it is.
 */
import type { Page } from "@playwright/test";
import { freezeClock } from "../../app-store/preview/film";

/** Chance, from a seed (mulberry32), as the page's own; `__chance` deals more. */
const deal = (seed: number) => {
  const chance = (a: number) => () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  (window as any).__chance = chance;
  Math.random = chance(seed);
};

/** From before the page's own scripts run. How often they ask while they load
 * differs from run to run: deal again (`dealAgain`) once all is loaded. */
export const seeded = (page: Page, seed: number) =>
  page.addInitScript(deal, seed);

export const dealAgain = (page: Page, seed: number) =>
  page.evaluate(deal, seed);

/** Stops the clock at `at` (ms), which must still be ahead of the page. */
export async function stopClockAt(page: Page, at: number) {
  // freezeClock stops it a second on from now.
  await page.clock.pauseAt(at - 1000);
  await freezeClock(page);
}

/** How long (ms) a fight has to load, by the page's clock, before that stops:
 * the same for every take. */
export const LOADS = 600_000;

/**
 * Stops the clock once the page has run for `ms`. A fight's idle moves and
 * its place between two snapshots count from there, not from the date.
 */
export async function stopClockAfter(page: Page, ms: number) {
  const opened = await page.evaluate(() => Date.now() - performance.now());
  await stopClockAt(page, Math.round(opened) + ms);
}
