import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import { overTheTown } from "../../apps/client/src/story/comic/chapters/chapter-7-twins";

/**
 * Fizz and Crackle hang small over Coilworks, behind the picture the camera
 * looks past. The tram's wire once ran across it, through both their faces:
 * that picture stays clear where the Twins are.
 */
const COMIC = fileURLToPath(
  new URL("../../apps/client/src/story/comic/", import.meta.url),
);
/** How far a camera's move can slide the near picture past them, in % of it. */
const SLIDE = 10;

test("nothing in front crosses the Twins over the town", async ({ page }) => {
  const near = (BACKDROPS["coilworks-wide-swap"].layers.near ?? []).map(
    ({ picture }) => picture,
  );
  expect(near.length).toBeGreaterThan(0);
  const at = overTheTown("hurt").map(({ spot }) => spot.x);
  const span = [Math.min(...at) - SLIDE, Math.max(...at) + SLIDE];
  await page.goto("/");
  const inked = await page.evaluate(
    async ({ src, near, span }) => {
      const { loadPictures } = await import(
        /* @vite-ignore */ `/@fs${src}scenery/pictures.ts`
      );
      const pictures: Map<string, HTMLImageElement> = await loadPictures(near);
      return near.map((name) => {
        const img = pictures.get(name)!;
        const canvas = document.createElement("canvas");
        const left = Math.floor((img.naturalWidth * span[0]) / 100);
        canvas.width = Math.ceil((img.naturalWidth * span[1]) / 100) - left;
        canvas.height = img.naturalHeight;
        const c = canvas.getContext("2d")!;
        c.drawImage(img, -left, 0);
        const { data } = c.getImageData(0, 0, canvas.width, canvas.height);
        let pixels = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 8) pixels++;
        return { name, pixels };
      });
    },
    { src: COMIC, near, span },
  );
  expect(inked).toEqual(near.map((name) => ({ name, pixels: 0 })));
});
