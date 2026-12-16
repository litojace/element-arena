import { expect, test } from "@playwright/test";
import { holdClock } from "./canvas-on-top";

// A held clock holds every frame the page draws, the ones it had already
// asked the browser for too (canvas-on-top.ts, the issue #1370). On CI a
// real frame can come hundreds of milliseconds late; here the page's
// frames are made that late, so the frame owed from before the hold would
// run well after `holdClock` returns, as it did there.

/** How late the page's real frames come (ms). */
const LATE = 300;

test("after the clock is held, no frame owed from before it still runs", async ({
  page,
}) => {
  await page.goto("about:blank");
  await page.evaluate((late) => {
    const frame = window.requestAnimationFrame.bind(window);
    const wait = window.setTimeout.bind(window);
    // A slow renderer: each frame comes `late` after it is asked for.
    window.requestAnimationFrame = (run) =>
      frame(() => void wait(() => frame(run), late));
    // An animation loop, as the game's canvases run: it asks for its next
    // frame by the page's `requestAnimationFrame`, whichever that is now.
    const state = { ticks: 0 };
    (window as unknown as { __loop: typeof state }).__loop = state;
    const tick = () => {
      state.ticks++;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, LATE);
  const ticks = () =>
    page.evaluate(
      () => (window as unknown as { __loop: { ticks: number } }).__loop.ticks,
    );
  await expect.poll(ticks, "the loop runs").toBeGreaterThan(1);

  await holdClock(page);
  const held = await ticks();
  // Real time passes, far longer than a late frame: nothing may draw.
  await new Promise((done) => setTimeout(done, LATE * 4));
  expect(await ticks(), "ticks while the clock is held").toBe(held);

  // …and the loop is the held clock's to run.
  await page.clock.runFor(100);
  expect(await ticks(), "ticks the held clock ran").toBeGreaterThan(held);
});
