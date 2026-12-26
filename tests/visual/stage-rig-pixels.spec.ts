import { expect, test, type Page } from "@playwright/test";
import { openLobby } from "./helpers";
import { shopServer } from "./shop-server";

/**
 * A stage draws its fighter from pixels, never from an SVG image.
 *
 * The menus' stages (shop-preview.ts) draw a rig with Phaser's canvas
 * renderer. Their parts used to stay SVG images, and a 2D canvas renders an
 * SVG image's vectors again on every drawImage: every part's paths, masks,
 * patterns and filters, sixty times a second. A Mythical's parts are the
 * heaviest drawings in the game, and its stage is where the owner saw the
 * lag (15 Dec 2026). Each part is now painted once (animation/rig-raster.ts)
 * and drawn from that.
 *
 * Counted on the canvas the player sees, over real frames: draws whose
 * source is an `<img>` (an SVG image) must be none, and the fighter must
 * still be drawn, part by part.
 */
test.use({
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  isMobile: true,
});

/** Count what each frame draws onto the stage's own canvas, by source. */
async function countStageDraws(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as {
      __stageDraws: { svgImages: number; pixels: number };
    };
    w.__stageDraws = { svgImages: 0, pixels: 0 };
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (
      this: CanvasRenderingContext2D,
      ...args: unknown[]
    ) {
      // Only the stage's canvas: a part is painted once into a canvas of
      // its own, off the page.
      if (this.canvas.closest?.(".fighter-rig-stage")) {
        if (args[0] instanceof HTMLImageElement) w.__stageDraws.svgImages++;
        else w.__stageDraws.pixels++;
      }
      return (draw as (...a: unknown[]) => void).apply(this, args);
    } as typeof draw;
  });
}
const frames = (page: Page, n: number) =>
  page.evaluate(
    (n) =>
      new Promise<void>((done) => {
        let i = 0;
        const tick = () => (++i < n ? requestAnimationFrame(tick) : done());
        requestAnimationFrame(tick);
      }),
    n,
  );

for (const look of [
  { name: "a Goldmend at Stage III", skin: "voltkit-goldmend" },
  { name: "a Void Knight at Stage III", skin: "voltkit-stormcrown" },
  { name: "a champion's own look", skin: null },
])
  test(`the Lobby draws ${look.name} from pixels, never from an SVG image`, async ({
    page,
  }) => {
    await countStageDraws(page);
    await shopServer(page, {
      looks: look.skin ? { voltkit: { skin: look.skin, stage: 3 } } : {},
    } as never);
    await openLobby(page);
    const art = page.locator("#lobby-fighter-art");
    await expect(art).toHaveClass(/is-ready/, { timeout: 60_000 });
    await expect(art).toHaveAttribute("data-preview-champion", "voltkit");
    await expect(art).toHaveAttribute("data-rendering", "true");
    await frames(page, 5);
    await page.evaluate(() => {
      const w = window as unknown as {
        __stageDraws: { svgImages: number; pixels: number };
      };
      w.__stageDraws.svgImages = w.__stageDraws.pixels = 0;
    });
    await frames(page, 30);
    const draws = await page.evaluate(
      () =>
        (
          window as unknown as {
            __stageDraws: { svgImages: number; pixels: number };
          }
        ).__stageDraws,
    );
    expect(
      draws.svgImages,
      "SVG images drawn onto the stage's canvas in 30 frames",
    ).toBe(0);
    // The fighter is still drawn, part by part, every frame.
    expect(draws.pixels).toBeGreaterThan(30 * 8);
  });
