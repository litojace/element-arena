/**
 * Draws the launch Reel's words (words.ts) to OUT/words/: each shot's band
 * and line as PNGs, and the end card as a film whose rays turn slowly.
 * Nothing is written unless every number is the game's, every word sits in
 * the safe zone and no letter falls back to another font. Run by edit.ts.
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { Clip } from "../../app-store/preview/film";
import { COVER } from "../../tiktok/safe-zone";
import { showChecked } from "../reel-page";
import { FPS, OUT, SHOTS } from "./plan";
import { secondsOf } from "./timing";
import { bandPage, endPage, linePage } from "./words";
import { assertWordsTrue } from "./words-check";

export const WORDS = `${OUT}/words`;
/** How far the end card's rays turn, in degrees a second. */
const TURN = 2.5;

export async function drawWords() {
  assertWordsTrue();
  mkdirSync(WORDS, { recursive: true });
  const browser = await chromium.launch(
    process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  );
  try {
    const page = await browser.newPage({ viewport: COVER });
    for (const { shot } of SHOTS) {
      if (shot === "end") continue;
      for (const [kind, html] of [
        ["band", bandPage(shot)],
        ["line", linePage(shot)],
      ]) {
        const file = `${WORDS}/${kind}-${shot}`;
        await showChecked(page, `${file}.html`, html);
        await page.screenshot({ path: `${file}.png`, omitBackground: true });
      }
    }
    await showChecked(page, `${WORDS}/end.html`, endPage());
    await page.screenshot({ path: `${WORDS}/end.png` });
    if (process.env.STILL_WORDS) return;
    const clip = new Clip(`${WORDS}/end.mp4`);
    for (let f = 0; f < Math.round(secondsOf("end") * FPS); f++) {
      await page.evaluate(
        (deg) => {
          document.getElementById("rays")!.style.transform =
            `rotate(${deg}deg)`;
        },
        (f / FPS) * TURN,
      );
      await clip.add(await page.screenshot());
    }
    await clip.close();
  } finally {
    await browser.close();
  }
}

if (process.argv[1]?.endsWith("draw.ts")) await drawWords();
