/**
 * Puts the words on the cover's and the story's pictures (poster.spec.ts):
 * OUT/update-reel-<name>.jpg, 1080 x 1920, and the cover's 3:4 view in the
 * grid, OUT/update-reel-cover-grid.jpg, to look at.
 *
 *   PW_CHROMIUM=<chrome> npx tsx scripts/instagram/update-reel/poster.ts
 */
import { chromium } from "@playwright/test";
import { existsSync } from "node:fs";
import path from "node:path";
import { COVER, GRID_CROP } from "../../tiktok/safe-zone";
import { showChecked } from "../reel-page";
import { OUT } from "./plan";
import { POSTERS, pictureOf } from "./posters";
import { posterPage } from "./words";
import { assertWordsTrue } from "./words-check";

assertWordsTrue();
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
try {
  const page = await browser.newPage({ viewport: COVER });
  const jpg = { type: "jpeg", quality: 93 } as const;
  for (const poster of POSTERS) {
    const picture = path.resolve(pictureOf(poster));
    if (!existsSync(picture))
      throw new Error(`update-reel: no ${picture}: run poster.spec.ts first`);
    const file = `${OUT}/update-reel-${poster.name}`;
    await showChecked(
      page,
      `${OUT}/posters/${poster.name}.html`,
      posterPage(picture, poster),
    );
    await page.screenshot({ ...jpg, path: `${file}.jpg` });
    if (poster.name === "cover")
      await page.screenshot({
        ...jpg,
        path: `${file}-grid.jpg`,
        clip: GRID_CROP,
      });
  }
} finally {
  await browser.close();
}
