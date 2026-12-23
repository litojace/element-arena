import type { Page } from "@playwright/test";

/**
 * `window.__eachFrame(look)`: calls `look` once in every frame, on exactly
 * what that frame paints, until the function it returns is called.
 *
 * A frame runs its drawing (requestAnimationFrame), lays the page out, tells
 * the ResizeObservers, and paints. A `look` in the first step misses what the
 * page does on a resize; one sent after the frame (a message, a timer) can
 * run after a test has changed the page again, and then reads a layout no
 * one has seen (a friend who joined 100 ms earlier on a busy machine, 23 Dec
 * 2026: "a scene is cut" in 1 run of 10). So it looks as the last
 * ResizeObserver of the frame: a new one each time, which the browser tells
 * after all the older ones.
 */
export const eachFrame = (page: Page) =>
  page.evaluate(() => {
    (window as any).__eachFrame = (look: () => void) => {
      let on = true;
      const next = () => {
        if (!on) return;
        const last = new ResizeObserver(() => {
          last.disconnect();
          if (on) look();
        });
        last.observe(document.body);
        requestAnimationFrame(next);
      };
      requestAnimationFrame(next);
      return () => (on = false);
    };
  });
