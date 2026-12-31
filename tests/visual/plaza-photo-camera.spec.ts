import { expect, test, type Page } from "@playwright/test";
import { PLAZA_PHOTO_CAMERA } from "../../packages/shared/src/plaza";
import { PLAZA_PHOTO_SHOT } from "../../packages/shared/src/plaza-photo";
import { openPlaza, settle, skipTour, snap } from "./helpers";

// The Photo Spot's camera stands in front of the arch and is never in the
// picture it takes (owner, 31 Dec). Its mint is a color nothing else has where
// it stands, so counting it there tells whether the camera is drawn.

/** Where the page's own player stands for the photo (plaza-album.spec.ts). */
const PHOTO_SPOT = { x: 1010, y: 520 };

interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Where the camera would be in the photo (px): its feet and what is above. */
function cameraInPhoto(): Area {
  const { w, h, zoom, up } = PLAZA_PHOTO_SHOT;
  const feet = {
    x: w / 2 + (PLAZA_PHOTO_CAMERA.x - PHOTO_SPOT.x) * zoom,
    y: h / 2 + (PLAZA_PHOTO_CAMERA.y - PHOTO_SPOT.y + up) * zoom,
  };
  const side = 30 * zoom,
    tall = 95 * zoom;
  return { x: feet.x - side, y: feet.y - tall, w: side * 2, h: tall };
}

/** How many pixels of a picture, or of one area of it, have its mint. */
const mintIn = (page: Page, src: string, area?: Area) =>
  page.evaluate(
    async ({ from, area }) => {
      const img = new Image();
      img.src = from;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0);
      const { x, y, w, h } = area ?? { x: 0, y: 0, w: c.width, h: c.height };
      const { data } = g.getImageData(x, y, w, h);
      let n = 0;
      for (let i = 0; i < data.length; i += 4) {
        const [r, gr, b] = [data[i], data[i + 1], data[i + 2]];
        if (gr > 165 && gr - r > 65 && b > 145 && gr > b && gr - b < 45) n++;
      }
      return n;
    },
    { from: src, area },
  );

for (const { width, height } of [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 1440, height: 900 },
])
  test.describe(`the Photo Spot's camera at ${width}x${height}`, () => {
    const phone = width < 1000;
    test.use({ viewport: { width, height }, isMobile: phone, hasTouch: phone });
    test("stands on the Plaza and is not in the photo", async ({
      page,
    }, info) => {
      await skipTour(page);
      const errors = await openPlaza(page);
      await page.evaluate(
        ({ x, y }) => (window as any).__plazaPosition(x, y),
        PHOTO_SPOT,
      );
      const button = page.locator('#pz-interact[data-id="photo"]');
      await expect(button).toBeVisible({ timeout: 20_000 });
      // The view has caught up with the player once the camera shows.
      const canvas = page.locator(".plaza-layer canvas").first();
      await expect
        .poll(
          async () => {
            const png = (await canvas.screenshot()).toString("base64");
            return mintIn(page, `data:image/png;base64,${png}`);
          },
          { timeout: 20_000 },
        )
        .toBeGreaterThan(150);
      await snap(page, info, `photo-camera-${width}x${height}`);
      await button.click();
      const photo = page.locator("#pz-photo .polaroid img");
      await expect(photo).toBeVisible();
      await settle(page);
      await snap(page, info, `photo-without-camera-${width}x${height}`);
      const src = (await photo.getAttribute("src"))!;
      expect(
        await mintIn(page, src, cameraInPhoto()),
        "the camera is in its own photo",
      ).toBe(0);
      expect(errors).toEqual([]);
    });
  });
