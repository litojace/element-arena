import type { Page } from "@playwright/test";

/**
 * Draw this page's frames no faster than one every `everyMs` (before the
 * page opens): a slow phone's or CI runner's pace, on any machine. Whatever
 * waits on frames (a camera easing, an effect fading) then takes as long as
 * it does there, so a test that measured too early fails here too.
 *
 * A frame that is drawn runs everything that asked for it: callbacks of one
 * frame get the same `time`, and all of them run. (Only the first did: with
 * two loops on the page, each took the frame from the other in turn, and a
 * loop the harness added for its own clock kept a battle's court from ever
 * showing, the issue #1458.)
 */
export async function slowFrames(page: Page, everyMs: number) {
  await page.addInitScript((everyMs) => {
    const frame = window.requestAnimationFrame.bind(window);
    let last = -Infinity;
    window.requestAnimationFrame = (callback) =>
      frame(function wait(time) {
        if (time !== last && time - last < everyMs) return void frame(wait);
        last = time;
        callback(time);
      });
  }, everyMs);
}
