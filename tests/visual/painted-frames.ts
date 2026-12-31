import type { Page } from "@playwright/test";

/**
 * What a canvas shows, read in the page.
 *
 * `window.__drawnOn(canvas)`: how much of it is drawn, 0 (empty) to 1: the
 * share of a 32 by 32 picture of it that is opaque. The whole canvas, not a
 * spot on the fighter: Tidefin's greeting lunges clean off the middle of its
 * body for a fifth of a second.
 *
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
export const readFrames = (page: Page) =>
  page.evaluate(() => {
    const small = document.createElement("canvas");
    small.width = small.height = 32;
    const g = small.getContext("2d", { willReadFrequently: true })!;
    (window as any).__drawnOn = (canvas: HTMLCanvasElement) => {
      g.clearRect(0, 0, 32, 32);
      if (canvas.width && canvas.height) g.drawImage(canvas, 0, 0, 32, 32);
      const { data } = g.getImageData(0, 0, 32, 32);
      let opaque = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 200) opaque++;
      return opaque / 1024;
    };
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
