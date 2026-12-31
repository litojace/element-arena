import { expect, type Page } from "@playwright/test";

/** What Playwright says of a moment that has already passed. */
const GONE_BY = "Cannot fast-forward to the past";

/**
 * Pause a page's running clock (page.clock.install), at `at` or a moment from
 * now, before jumping it with `fastForward`, stepping it with `runFor`, or
 * running it on to show that nothing happens.
 *
 * While the clock runs beside real time, a small step of its own can end late
 * and set it back to where that step began: after a jump (3 of 180 were lost
 * that way, 22 Dec, and a wait the test had jumped over began again), and
 * after the pause itself (2 of 400, by a second: the page's next timers and
 * frames were then a second away, and a camera nobody moved looked at rest).
 * So this pauses again until the pause holds; then no step is under way.
 *
 * A slow renderer can answer only after the moment has gone by (CI, 29 Dec),
 * and Playwright then refuses it. With no `at` asked for, the next try takes
 * a moment twice as far off.
 *
 * For a page whose clock isn't in yet, and whose frames must stand still:
 * `holdClock` (canvas-on-top.ts).
 */
export async function pauseClock(page: Page, at?: Date) {
  const now = () => page.evaluate(() => Date.now());
  // Playwright pauses at a moment to come, not at now: 5 s leaves a slow
  // renderer time to answer.
  let ahead = 5_000,
    moment = at?.getTime() ?? (await now()) + ahead;
  await expect
    .poll(
      async () => {
        try {
          await page.clock.pauseAt(moment);
        } catch (error) {
          if (at || !String(error).includes(GONE_BY)) throw error;
          ahead *= 2;
          moment = (await now()) + ahead;
          return false;
        }
        // Real time, for a step under way to end.
        await page.waitForTimeout(50);
        return (await now()) === moment;
      },
      { message: "the page's clock stays where it was paused" },
    )
    .toBe(true);
}
