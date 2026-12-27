/**
 * Draws a 2.0 Reel's words (words.ts) to OUT/words/: its lines and the
 * line-up's bands as PNGs, its end card as a film whose rays turn slowly.
 * Stops where a word leaves the safe zone or falls back to another font.
 *
 *   PW_CHROMIUM=<chrome> npx tsx scripts/instagram/reels-2-0/draw.ts <reel>
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { Clip } from "../../app-store/preview/film";
import { showChecked } from "../reel-page";
import { FPS, OUT, REEL } from "./plan";
import { EDITS } from "./trials";
import {
  ELEMENTS,
  bandPage,
  endPage,
  linePage,
  championsOf,
  linePicture,
  movePage,
  movePicture,
  namePage,
} from "./words";

/** How far the end card's rays turn, in degrees a second. */
const TURN = 2.5;

const name = process.argv[2];
const reel = EDITS[name];
if (!reel)
  throw new Error(
    `draw: no Reel "${name}": one of ${Object.keys(EDITS).join(", ")}`,
  );
const words = `${OUT}/words`;
mkdirSync(words, { recursive: true });
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
try {
  const page = await browser.newPage({ viewport: REEL });
  const picture = async (file: string, html: string) => {
    await showChecked(page, `${words}/${file}.html`, html);
    await page.screenshot({
      path: `${words}/${file}.png`,
      omitBackground: true,
    });
  };
  for (const [i, line] of reel.lines.entries())
    await picture(
      linePicture(name, i),
      linePage({ top: reel.wordsTop, ...line }),
    );
  for (const { move } of reel.moves ?? [])
    await picture(movePicture(move), movePage(move, reel.wordsTop));
  if (reel.shots.some((s) => s.film === "lineup")) {
    for (const e of ELEMENTS) {
      await picture(`band-${e}`, bandPage(e));
      for (const id of championsOf(e))
        await picture(`name-${id}`, namePage(id));
    }
  }
  await picture(`${name}-end`, endPage(reel.end.colour));
  const clip = new Clip(`${words}/${name}-end.mp4`);
  for (let f = 0; f < Math.round(reel.end.seconds * FPS); f++) {
    await page.evaluate(
      (deg) => {
        document.getElementById("rays")!.style.transform = `rotate(${deg}deg)`;
      },
      (f / FPS) * TURN,
    );
    await clip.add(await page.screenshot());
  }
  await clip.close();
} finally {
  await browser.close();
}
