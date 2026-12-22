import type { Page } from "@playwright/test";

/**
 * Pause a page's running clock (page.clock.install) before jumping it with
 * `fastForward`, or running it on to show that nothing happens. While it runs
 * beside real time, a small step of its own can end after the jump and set
 * the clock back to before it: 3 of 180 jumps were lost that way (22 Dec), and
 * a wait the test had jumped over began again. For a page whose clock isn't in
 * yet, and whose frames must stand still: `holdClock` (canvas-on-top.ts).
 */
export async function pauseClock(page: Page) {
  // Playwright pauses at a moment to come, not at now: 5 s leaves a slow
  // renderer time to answer.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 5_000));
}
