/**
 * Puts the words on the launch Reel's cover picture (cover.spec.ts) and
 * writes OUT/launch-reel-cover.jpg, 1080 x 1920, and the grid's 3:4 view of
 * it, OUT/launch-reel-cover-grid.jpg, to look at.
 *
 *   PW_CHROMIUM=<chrome> npx tsx scripts/instagram/launch-reel/cover.ts
 */
import { chromium } from "@playwright/test";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { COVER, GRID_CROP } from "../../tiktok/safe-zone";
import { showChecked } from "../reel-page";
import { COVER_SHOT, coverFile } from "./cover-shot";
import { OUT } from "./plan";
import { coverPage } from "./words";

const { dump, frame, height } = COVER_SHOT;
const picture = path.resolve(coverFile(dump, frame, height));
if (!existsSync(picture))
  throw new Error(`launch-reel: no ${picture}: run cover.spec.ts first`);

const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
try {
  const page = await browser.newPage({ viewport: COVER });
  mkdirSync(`${OUT}/words`, { recursive: true });
  await showChecked(page, `${OUT}/words/cover.html`, coverPage(picture));
  const jpg = { type: "jpeg", quality: 92 } as const;
  await page.screenshot({ ...jpg, path: `${OUT}/launch-reel-cover.jpg` });
  await page.screenshot({
    ...jpg,
    path: `${OUT}/launch-reel-cover-grid.jpg`,
    clip: GRID_CROP,
  });
} finally {
  await browser.close();
}
