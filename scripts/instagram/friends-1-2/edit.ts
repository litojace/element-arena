/**
 * Puts the Reel together: the film, the words and end card over it, the sound.
 *
 *   npx tsx scripts/instagram/friends-1-2/edit.ts <film.mp4> <sound.wav> <out.mp4> [instagram|tiktok]
 */
import { chromium } from "@playwright/test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { levelled } from "../level";
import { KEEP as COVER_KEEP, probe, run, showChecked } from "../reel-page";
import type { Store } from "./end-card";
import { overlayAt, overlayPage, show } from "./overlay";
import { FPS, FROM, PICTURE, TO } from "./plan";

/** Words may go lower than on a cover: the caption covers the last 270 px. */
const KEEP = { ...COVER_KEEP, bottom: 1650 };

const [film, sound, out, store = "instagram"] = process.argv.slice(2);
if (store !== "instagram" && store !== "tiktok")
  throw new Error(`edit: "${store}" is not instagram or tiktok`);
const seconds = TO - FROM;
const frames = Math.round(seconds * FPS);
const folder = mkdtempSync(path.join(tmpdir(), "friends-1-2-"));
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
try {
  const page = await browser.newPage({ viewport: PICTURE });
  await page.addInitScript("globalThis.__name = (f) => f");
  await showChecked(
    page,
    `${folder}/overlay.html`,
    overlayPage(store as Store),
    KEEP,
  );
  let last = "",
    png = Buffer.alloc(0) as Buffer;
  for (let f = 0; f < frames; f++) {
    const now = overlayAt(f);
    if (JSON.stringify(now) !== last) {
      last = JSON.stringify(now);
      await page.evaluate(show, now);
      png = await page.screenshot({ omitBackground: true });
    }
    writeFileSync(`${folder}/${String(f).padStart(5, "0")}.png`, png);
  }
  mkdirSync(path.dirname(out), { recursive: true });
  // prettier-ignore
  run("ffmpeg", [
    "-v", "error", "-y", "-i", film, "-framerate", String(FPS), "-i", `${folder}/%05d.png`, "-i", sound,
    "-filter_complex", `[0:v]format=gbrp[f];[f][1:v]overlay=format=gbrp,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v];[2:a]${levelled(sound, seconds, 0.05)}[a]`,
    "-map", "[v]", "-map", "[a]", "-frames:v", String(frames), "-t", String(seconds), "-r", String(FPS),
    "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "16", "-maxrate", "16M", "-bufsize", "32M",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out,
  ]);
  console.log(out, JSON.stringify(probe(out)), run("md5sum", [out]).trim());
} finally {
  await browser.close();
  rmSync(folder, { recursive: true });
}
