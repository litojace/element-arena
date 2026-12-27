/**
 * Draws the newcomer posts to instagram/<post>-<n>.jpg.
 *
 *   npx tsx scripts/instagram/newcomer/make.ts [find-your-main | first-match | outrun]
 */
import { chromium, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { assertNoFontFallback } from "../../../tests/visual/font-fallback";
import { figures } from "./figures";
import { findYourMain } from "./find-your-main";
import { firstMatch } from "./first-match";
import { outrun } from "./outrun";
import { FEED, ROOT } from "./look";

const OUT = path.join(ROOT, "instagram");
const POSTS: Record<string, (page: Page) => Promise<string[]>> = {
  "find-your-main": async (page) => findYourMain(await figures(page)),
  "first-match": async () => firstMatch(),
  outrun: async () => outrun(),
};

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
try {
  const page = await browser.newPage({ viewport: FEED });
  for (const [name, slides] of Object.entries(POSTS)) {
    if (process.argv[2] && process.argv[2] !== name) continue;
    for (const [i, html] of (await slides(page)).entries()) {
      const sheet = path.join(OUT, "page.html");
      writeFileSync(sheet, html);
      await page.goto("file://" + sheet, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await assertNoFontFallback(page, `${name} ${i + 1}`);
      const over = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            "h1, h2, p, .tag, figcaption, .play, section, .page > *",
          ),
        ]
          .filter((e) => {
            const r = e.getBoundingClientRect();
            return (
              r.left < 20 ||
              r.right > innerWidth - 20 ||
              r.bottom > innerHeight - 30 ||
              e.scrollWidth > e.clientWidth + 1
            );
          })
          .map((e) => e.className + " " + e.textContent!.slice(0, 40)),
      );
      // Nobody in the group photo touches a neighbor or the picture's edge.
      const close = await page.evaluate(() => {
        const boxes = [...document.querySelectorAll(".group .fig")].map((e) =>
          e.getBoundingClientRect(),
        );
        return boxes.flatMap((a, i) =>
          a.left < 40 ||
          a.right > innerWidth - 40 ||
          a.bottom > innerHeight - 40
            ? [
                `${i} edge ${Math.round(a.left)}-${Math.round(a.right)}, foot ${Math.round(a.bottom)}`,
              ]
            : boxes
                .slice(i + 1)
                .flatMap((b, j) =>
                  a.right + 2 > b.left &&
                  b.right + 2 > a.left &&
                  a.bottom + 2 > b.top &&
                  b.bottom + 2 > a.top
                    ? [`${i}/${i + 1 + j}`]
                    : [],
                ),
        );
      });
      if (close.length)
        console.warn(`${name} ${i + 1}: too close: ${close.join(", ")}`);
      if (over.length)
        console.warn(`${name} ${i + 1}: out of room: ${over.join(" | ")}`);
      await page.screenshot({
        path: path.join(OUT, `${name}-${i + 1}.jpg`),
        type: "jpeg",
        quality: 93,
      });
    }
    console.log(`${name}: drawn`);
  }
} finally {
  await browser.close();
}
