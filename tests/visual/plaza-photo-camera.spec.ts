import { expect, test, type Page } from "@playwright/test";
import { PLAZA_PHOTO_CAMERA } from "../../packages/shared/src/plaza";
import { PLAZA_PHOTO_SHOT } from "../../packages/shared/src/plaza-photo";
import { openPlaza, settle, skipTour, snap } from "./helpers";

// The Photo Spot's camera stands in front of the arch and is never in the
// picture it takes (owner, 31 Dec; again 2 Jan), nor is its shadow, which the
// Plaza's ground has baked in. Its dark blue is a color nothing else has where
// it stands by day, so counting it there tells whether the camera is drawn.

/** Where the page's own player stands for the photo (plaza-album.spec.ts). */
const PHOTO_SPOT = { x: 1010, y: 520 };
const NOON = 0.42;

/** A picture of the Plaza: where its top left corner is, px to a Plaza px. */
interface Shot {
  src: string;
  x0: number;
  y0: number;
  scale: number;
}
/** What one shows where the camera stands: how many pixels have its dark
 *  blue, and how bright its shadow is beside the grass left and right. */
const atCamera = (page: Page, shot: Shot) =>
  page.evaluate(
    async ({ shot, at }) => {
      const img = new Image();
      img.src = shot.src;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0);
      /** The pixels `w` × `h` Plaza px round a point beside its feet. */
      const pixels = (dx: number, dy: number, w: number, h: number) => {
        const px = (v: number) => Math.round(v * shot.scale),
          { data } = g.getImageData(
            px(at.x + dx - w / 2 - shot.x0),
            px(at.y + dy - h / 2 - shot.y0),
            px(w),
            px(h),
          );
        return Array.from({ length: data.length / 4 }, (_, i) =>
          Array.from(data.subarray(i * 4, i * 4 + 3)),
        );
      };
      const light = (dx: number) => {
        const all = pixels(dx, 0, 16, 5);
        return (
          all.reduce((n, [r, gr, b]) => n + 0.3 * r + 0.59 * gr + 0.11 * b, 0) /
          all.length
        );
      };
      return {
        blue: pixels(0, -44, 44, 84).filter(
          ([r, gr, b]) => b > r + 12 && b > gr + 8 && r + gr + b < 330,
        ).length,
        shade: (2 * light(0)) / (light(-34) + light(34)),
      };
    },
    { shot, at: PLAZA_PHOTO_CAMERA },
  );

/** The Plaza as it is on the screen. */
async function onScreen(page: Page): Promise<Shot> {
  const view = await page.evaluate(() => {
    const { x0, y0, z } = (window as any).__plaza.view();
    return { x0, y0, scale: z * devicePixelRatio };
  });
  const png = await page.locator(".plaza-layer canvas").first().screenshot();
  return { ...view, src: `data:image/png;base64,${png.toString("base64")}` };
}
/** The photo in the polaroid on screen. */
async function inPhoto(page: Page): Promise<Shot> {
  const { w, h, zoom, up } = PLAZA_PHOTO_SHOT;
  const src = await page.locator("#pz-photo .polaroid img").getAttribute("src");
  return {
    src: src!,
    scale: zoom,
    x0: PHOTO_SPOT.x - w / 2 / zoom,
    y0: PHOTO_SPOT.y - up - h / 2 / zoom,
  };
}

for (const { width, height } of [
  { width: 667, height: 375 },
  { width: 852, height: 393 },
  { width: 1440, height: 900 },
])
  test.describe(`the Photo Spot's camera at ${width}x${height}`, () => {
    const phone = width < 1000;
    test.use({ viewport: { width, height }, isMobile: phone, hasTouch: phone });
    test("stands on the Plaza and is not in the photo, nor is its shadow", async ({
      page,
    }, info) => {
      await skipTour(page);
      const errors = await openPlaza(page);
      await page.evaluate(
        ({ at, tod }) => {
          const w = window as any;
          w.__plaza.setTod(tod);
          w.__plazaPosition(at.x, at.y);
        },
        { at: PHOTO_SPOT, tod: NOON },
      );
      const button = page.locator('#pz-interact[data-id="photo"]');
      await expect(button).toBeVisible({ timeout: 20_000 });
      // The view has caught up with the player once the camera shows.
      await expect
        .poll(async () => (await atCamera(page, await onScreen(page))).blue, {
          timeout: 20_000,
        })
        .toBeGreaterThan(150);
      await snap(page, info, `photo-camera-${width}x${height}`);
      await button.click();
      await expect(page.locator("#pz-photo .polaroid img")).toBeVisible();
      await settle(page);
      await snap(page, info, `photo-without-camera-${width}x${height}`);
      const { blue, shade } = await atCamera(page, await inPhoto(page));
      expect(blue, "the camera is in its own photo").toBe(0);
      expect(shade, "the camera's shadow is in its photo").toBeGreaterThan(0.9);
      expect(shade, "a light patch where its shadow was").toBeLessThan(1.1);
      expect(errors).toEqual([]);
    });
  });
