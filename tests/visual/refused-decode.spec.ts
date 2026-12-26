import { expect, test } from "@playwright/test";
import { openLobby, skipTour, snap } from "./helpers";
import { decodesRefused, refuseDecodes } from "./refuse-decodes";

// A painted picture the browser refuses to decode ahead still shows
// (art/picture-ready.ts): it loaded, and is decoded as it is first drawn.
// Taken for a missing one, it left the Lobby in its ink den and a comic's
// panel on bare paper. The loading curtain's painting: startup-curtain.spec.ts.
test("the Lobby's den and a comic's panel keep pictures whose decode was refused", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await skipTour(page);
    await refuseDecodes(page);
    const errors = await openLobby(page);
    // Painted, not in ink: the den's pictures are files.
    await expect(
      page.locator('#lobby-den image[href*=".webp"]').first(),
    ).toBeAttached();
    await snap(page, info, "refused-decode-lobby");

    await page.evaluate(() => {
      const w = window as unknown as {
        __storyComic: { open(id: string): Promise<unknown> };
      };
      void w.__storyComic.open("ch1.opening");
    });
    const panel = page.locator(".story-comic .sc-panel.is-shown").first();
    await expect(panel).toBeVisible({ timeout: 30_000 });
    // The vale behind the road, and the road itself.
    for (const picture of ["vale-far", "vale-mid"])
      await expect(
        panel.locator(`img[data-picture="${picture}"]`),
      ).toBeVisible();
    await snap(page, info, "refused-decode-comic");
    expect(await decodesRefused(page)).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
