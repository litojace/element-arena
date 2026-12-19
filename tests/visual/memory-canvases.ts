import type { Page } from "@playwright/test";

/**
 * Every 2D canvas of the page is drawn in memory, never on the GPU, from the
 * page's first script on: for a test that holds a canvas's pixels to the
 * bit. Call it before the page opens.
 *
 * Where it can, Chromium draws a 2D canvas on the GPU (CI's emulated one
 * too; the cloud container's draws in memory), and there the same canvas
 * calls can anti-alias small shapes a level differently from one painting to
 * the next: one picture to the eye, not to the bit. In memory the same calls
 * give the same pixels. It takes every 2D canvas, whoever makes it: a picture
 * in memory that draws a GPU helper canvas comes out as the GPU draws it.
 * Measurements: docs/match-preload.md, "Two GPU paintings are not the same
 * to the bit" (the issue #1447).
 */
export async function canvasesInMemory(page: Page) {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      options?: Record<string, unknown>,
    ) {
      return getContext.call(
        this,
        type,
        type === "2d" ? { ...options, willReadFrequently: true } : options,
      );
    } as typeof getContext;
  });
}
