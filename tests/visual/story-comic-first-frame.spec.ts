import { expect, test } from "@playwright/test";
import { openComic, stepOnce } from "./comic-reading";

/*
 * A panel's figures are there from its first frame. Its live canvas takes
 * over from the stills once it has drawn (comic-rig-game.ts `shown`); the
 * size observer then wiped it, and every panel opened with its cast missing
 * for a frame or more, their shadows left behind (22 Dec 2026).
 */

/** Counts, after each frame is painted, live canvases with nothing on them. */
function watchCanvases() {
  const seen = { live: 0, empty: 0 };
  (window as unknown as { liveCanvases: typeof seen }).liveCanvases = seen;
  const small = document.createElement("canvas");
  small.width = 64;
  small.height = 32;
  const pen = small.getContext("2d", { willReadFrequently: true })!;
  const look = () => {
    const live = document.querySelector<HTMLCanvasElement>(
      ".is-rigged canvas.sc-live",
    );
    if (!live) return;
    pen.clearRect(0, 0, 64, 32);
    pen.drawImage(live, 0, 0, 64, 32);
    seen.live++;
    if (!pen.getImageData(0, 0, 64, 32).data.some(Boolean)) seen.empty++;
  };
  const each = () => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = look;
    port2.postMessage(0);
    requestAnimationFrame(each);
  };
  requestAnimationFrame(each);
}

test("a panel's figures are there from its first frame", async ({
  browser,
}) => {
  const { context, page, errors } = await openComic(
    browser,
    "ch1.planA",
    "en",
    { width: 667, height: 375, phone: true },
    { before: watchCanvases },
  );
  const seen = () =>
    page.evaluate(
      () =>
        (
          window as unknown as {
            liveCanvases: { live: number; empty: number };
          }
        ).liveCanvases,
    );
  // The comic's opening, then a step onto the page after it.
  for (const step of ["as it opens", "a step on"]) {
    const before = (await seen()).live;
    await expect
      .poll(async () => (await seen()).live - before)
      .toBeGreaterThan(8);
    expect((await seen()).empty, step).toBe(0);
    await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
  }
  expect(errors).toEqual([]);
  await context.close();
});
