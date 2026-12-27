import type { Browser } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FPS } from "./options";

/** A folder of numbered frames as a film. */
export function film(frames: string, file: string) {
  execFileSync(process.env.FFMPEG ?? "ffmpeg", [
    ..."-y -loglevel error -framerate".split(" "),
    String(FPS),
    "-i",
    join(frames, "%04d.jpg"),
    ..."-c:v libx264 -pix_fmt yuv420p -crf 18 -movflags +faststart".split(" "),
    file,
  ]);
}

const font = (subset: string) =>
  `url(data:font/woff2;base64,${readFileSync(
    `apps/client/src/themes/poster/fonts/oswald-${subset}-700-normal.woff2`,
  ).toString("base64")})`;

/** The word on a film: white with a black outline, no box, in the game's
 *  Vietnamese heading font. */
export async function label(browser: Browser, words: string, file: string) {
  const page = await browser.newPage();
  await page.setContent(`<style>
    @font-face { font-family: Oswald; font-weight: 700; src: ${font("latin")}; }
    @font-face { font-family: OswaldVi; font-weight: 700; src: ${font("vietnamese")}; }
    body { margin: 0; background: none; }
    b { display: inline-block; padding: 8px 10px; font: 700 34px/1.5 Oswald, OswaldVi;
      color: #fff; -webkit-text-stroke: 7px #000; paint-order: stroke fill; }
  </style><b></b>`);
  await page.locator("b").evaluate((b, text) => (b.textContent = text), words);
  await page.evaluate(() => document.fonts.ready);
  await page.locator("b").screenshot({ path: file, omitBackground: true });
  await page.close();
}
