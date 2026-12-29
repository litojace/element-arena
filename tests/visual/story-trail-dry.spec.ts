import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  freshStoryState,
  trailStops,
} from "../../apps/client/src/story/world/world-model";
import { wayLayout } from "../../apps/client/src/story/world/trail/trail-way";

// Every stop needs road under it in its trail's painting. Chapter 2's
// causeway once ended at the Keeper, and the comic after it hung over open
// water (23 Dec); chapter 3's cobbles ended there too, three comics early.

/** Whether a patch's mean colour is the chapter's road, not its ground. */
const ROADS: Record<
  string,
  (red: number, green: number, blue: number) => boolean
> = {
  // Planks and stone are warm; the tide is blue.
  c2: (red, _green, blue) => red >= blue,
  // Boards and cobbles are violet by moonlight; the lawn is green.
  c3: (red, green) => red > green,
  // Pale flagstones, or the bridges' dark planks; turf is green, cloud peach
  // or a deeper violet.
  c4: (red, green, blue) =>
    red > green && (red - green < 20 || (red < 165 && blue < red)),
};

for (const [id, isRoad] of Object.entries(ROADS))
  test(`${id}'s stops all stand on the road`, async ({ page }) => {
    const chapter = STORY_CHAPTERS.find((c) => c.id === id)!;
    const [state] = freshStoryState([chapter]).chapters;
    const layout = wayLayout(trailStops(chapter, state, new Set()), chapter.id);
    expect(layout.spots.length).toBeGreaterThan(layout.keeper + 1);
    const picture = readFileSync(
      fileURLToPath(
        new URL(
          `../../apps/client/src/story/world/trail/painted/trail-${id}-ground.webp`,
          import.meta.url,
        ),
      ),
    );
    const colours = await page.evaluate(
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
        const side = 24;
        return spots.map(([x, y]) => {
          const { data } = c.getImageData(
            Math.round(x * scale) - side / 2,
            Math.round(y * scale) - side / 2,
            side,
            side,
          );
          const sum = [0, 0, 0];
          data.forEach((value, p) => {
            if (p % 4 < 3) sum[p % 4] += value;
          });
          return sum.map((n) => Math.round(n / side ** 2));
        });
      },
      {
        src: `data:image/webp;base64,${picture.toString("base64")}`,
        spots: layout.spots.map(([x, y]) => [x, y] as const),
        width: layout.width,
      },
    );
    expect(
      colours.flatMap(([red, green, blue], i) =>
        isRoad(red, green, blue) ? [] : [`stop ${i}: ${red},${green},${blue}`],
      ),
    ).toEqual([]);
  });
