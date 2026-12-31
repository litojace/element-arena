/**
 * The Reel's cover and its Instagram story: a frame of the film without its
 * overlay, bare words, the logo, checked for size and fonts.
 *
 *   npx tsx scripts/instagram/friends-1-2/picture.ts <film.mp4> <seconds> <out.jpg> <cover|story>
 */
import { chromium } from "@playwright/test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { run, showChecked } from "../reel-page";
import { picturePage } from "./overlay";
import { PICTURE, PICTURES } from "./plan";

const [film, at, out, kind] = process.argv.slice(2);
if (kind !== "cover" && kind !== "story")
  throw new Error(`picture: "${kind}" is not cover or story`);
const folder = mkdtempSync(path.join(tmpdir(), "friends-1-2-"));
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
try {
  const shot = `${folder}/shot.png`;
  // prettier-ignore
  run("ffmpeg", ["-v", "error", "-y", "-ss", at, "-i", film, "-frames:v", "1", shot]);
  const page = await browser.newPage({ viewport: PICTURE });
  await page.addInitScript("globalThis.__name = (f) => f");
  const data = `data:image/png;base64,${readFileSync(shot).toString("base64")}`;
  await showChecked(
    page,
    `${folder}/${kind}.html`,
    picturePage(data, PICTURES[kind]),
  );
  await page.screenshot({ path: out, type: "jpeg", quality: 93 });
} finally {
  await browser.close();
  rmSync(folder, { recursive: true });
}
