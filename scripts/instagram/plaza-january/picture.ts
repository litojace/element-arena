/**
 * A Reel's cover or story: one frame of its film with its line.
 *
 *   npx tsx scripts/instagram/plaza-january/picture.ts <reel> <cover|story>
 *
 * Writes OUT/<reel>/<reel>-<cover|story>.jpg.
 */
import { chromium } from "@playwright/test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { KEEP, run, showChecked } from "../reel-page";
import { REELS } from "./reels";
import { OUT, REEL } from "./view";
import { picturePage } from "./words";

const [name, kind] = process.argv.slice(2);
const reel = REELS[name];
if (!reel) throw new Error(`picture: no reel "${name}"`);
if (kind !== "cover" && kind !== "story")
  throw new Error(`picture: "${kind}" is not cover or story`);
const folder = mkdtempSync(path.join(tmpdir(), "plaza-january-"));
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
try {
  const shot = `${folder}/shot.png`,
    out = `${OUT}/${name}/${name}-${kind}.jpg`;
  // prettier-ignore
  run("ffmpeg", ["-v", "error", "-y", "-ss", String(reel[kind].at), "-i", `${OUT}/${name}/film.mp4`, "-frames:v", "1", shot]);
  const page = await browser.newPage({ viewport: REEL });
  await page.addInitScript("globalThis.__name = (f) => f");
  await showChecked(
    page,
    `${folder}/${kind}.html`,
    picturePage(
      `data:image/png;base64,${readFileSync(shot).toString("base64")}`,
      reel[kind],
    ),
    KEEP,
  );
  await page.screenshot({ path: out, type: "jpeg", quality: 93 });
  console.log(out);
} finally {
  await browser.close();
  rmSync(folder, { recursive: true });
}
