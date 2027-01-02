/** How long a match takes to draw each frame (stage.ts opens it). */
import type { Page } from "@playwright/test";
import { step } from "./stage";

/** Times each frame the game draws from here on, finished on the canvas before
 *  the next: [its scene code, the whole of it], ms. */
export const timeFrames = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      game = w.__battle,
      gl = game.renderer.gl,
      pixel = new Uint8Array(4),
      // The loop keeps the step it was started with.
      step = game.loop.callback;
    w.__frames = [];
    game.loop.callback = (time: number, delta: number) => {
      const start = w.__realNow();
      step(time, delta);
      const code = w.__realNow() - start;
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      w.__frames.push([code, w.__realNow() - start]);
    };
  });

/** One stretch of the match, and the time of each frame drawn in it. */
export async function frames(page: Page, seconds: number): Promise<number[][]> {
  await page.evaluate(() => void ((window as any).__frames = []));
  await step(page, Math.round(seconds * 30));
  return page.evaluate(() => (window as any).__frames);
}
/** The value `share` of the way up the list, sorted: 0.95 is its p95. */
export const at = (list: number[], share: number) =>
  [...list].sort((a, b) => a - b)[Math.floor(share * (list.length - 1))];
export const mean = (list: number[]) =>
  list.reduce((sum, ms) => sum + ms, 0) / list.length;
/** The mean of the middle half: what swings far either way doesn't count. */
export const middle = (list: number[]) =>
  mean(
    [...list]
      .sort((a, b) => a - b)
      .slice(list.length / 4, (3 * list.length) / 4),
  );
