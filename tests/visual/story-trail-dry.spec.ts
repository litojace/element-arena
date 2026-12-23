import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  freshStoryState,
  trailStops,
} from "../../apps/client/src/story/world/world-model";
import { wayLayout } from "../../apps/client/src/story/world/trail/trail-way";

// The Shallows' trail crosses a tide, so every stop needs road under it in
// the painting. The causeway once ended at the Keeper, and the comic after
// it hung over open water (23 Dec).

const PICTURE = fileURLToPath(
  new URL(
    "../../apps/client/src/story/world/trail/painted/trail-c2-ground.webp",
    import.meta.url,
  ),
);

test("chapter 2's stops all stand on the road, never on water", async ({
  page,
}) => {
  const chapter = STORY_CHAPTERS.find((c) => c.id === "c2")!;
  const [state] = freshStoryState([chapter]).chapters;
  const stops = trailStops(chapter, state, new Set());
  const layout = wayLayout(stops);
  expect(layout.spots.length).toBeGreaterThan(layout.keeper + 1);
  const wet = await page.evaluate(
    async ({ src, spots, width }) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const c = canvas.getContext("2d", { willReadFrequently: true })!;
      c.drawImage(image, 0, 0);
      const scale = image.width / width;
      return spots.flatMap(([x, y], i) => {
        const side = 24;
        const { data } = c.getImageData(
          Math.round(x * scale) - side / 2,
          Math.round(y * scale) - side / 2,
          side,
          side,
        );
        let red = 0,
          blue = 0;
        for (let p = 0; p < data.length; p += 4) {
          red += data[p];
          blue += data[p + 2];
        }
        // Planks and stone are warm; the tide is blue.
        return blue > red ? [`stop ${i}`] : [];
      });
    },
    {
      src: `data:image/webp;base64,${readFileSync(PICTURE).toString("base64")}`,
      spots: layout.spots.map(([x, y]) => [x, y] as const),
      width: layout.width,
    },
  );
  expect(wet).toEqual([]);
});
