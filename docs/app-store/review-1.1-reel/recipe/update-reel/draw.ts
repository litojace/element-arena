/**
 * Draws the version 1.1 Reel's words (words.ts) to OUT/words/ as PNGs.
 * Nothing is written unless they are true of the game, sit in the safe
 * zone and no letter falls back to another font. Run by edit.ts.
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { COVER } from "../../tiktok/safe-zone";
import { showChecked } from "../reel-page";
import { OUT, SHOTS } from "./plan";
import { endPage, linePage, shadePage } from "./words";
import { assertWordsTrue } from "./words-check";

export const WORDS = `${OUT}/words`;

export async function drawWords() {
  assertWordsTrue();
  mkdirSync(WORDS, { recursive: true });
  const browser = await chromium.launch(
    process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  );
  try {
    const page = await browser.newPage({ viewport: COVER });
    for (const [name, html] of [
      ["shade", shadePage()],
      ...SHOTS.flatMap(({ shot }) =>
        shot === "end" ? [] : [[shot, linePage(shot)]],
      ),
      ["end", endPage()],
      ["pressed", endPage(true)],
    ]) {
      await showChecked(page, `${WORDS}/${name}.html`, html);
      await page.screenshot({
        path: `${WORDS}/${name}.png`,
        omitBackground: true,
      });
    }
  } finally {
    await browser.close();
  }
}

if (process.argv[1]?.endsWith("draw.ts")) await drawWords();
