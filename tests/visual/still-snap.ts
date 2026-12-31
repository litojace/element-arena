import type { Page, TestInfo } from "@playwright/test";
import { snap } from "./helpers";

/**
 * `snap` of a page that never rests (the Plaza, the story's map), with the
 * page's own frames held while the picture is taken. A machine without a
 * graphics chip draws a big screen's frames slower than such a page sends
 * them, and a picture waits behind them all: 7 to 25 s for the Plaza at
 * 1440x900, 0.5 s with its frames held and the queue empty. A few pictures
 * used up a test's 90 s (stickers.spec.ts, 25 Dec 2026). The frames held back
 * run once it is taken.
 */
export async function snapStill(page: Page, info: TestInfo, name: string) {
  await page.evaluate(() => {
    const w = window as any,
      ask = window.requestAnimationFrame,
      drop = window.cancelAnimationFrame,
      held = new Map<number, FrameRequestCallback>();
    // Below every id the browser gives, so that a held one can be dropped.
    let id = 0;
    window.requestAnimationFrame = (run) => (held.set(--id, run), id);
    window.cancelAnimationFrame = (which) =>
      void (held.delete(which) || drop.call(window, which));
    w.__letFramesGo = () => {
      window.requestAnimationFrame = ask;
      // (`cancelAnimationFrame` stays ours: a held id may still be dropped.)
      for (const [which, run] of held)
        ask.call(window, (time) => {
          if (held.delete(which)) run(time);
        });
    };
  });
  try {
    await snap(page, info, name);
  } finally {
    await page.evaluate(() => (window as any).__letFramesGo());
  }
}
