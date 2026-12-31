/**
 * Puts a Reel together: the film, what lies over it, the song.
 *
 *   npx tsx scripts/instagram/plaza-january/edit.ts <reel> <instagram|tiktok>
 *
 * Reads OUT/<reel>/film.mp4 and song.wav; writes OUT/<reel>/<reel>-<store>.mp4.
 */
import { chromium } from "@playwright/test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { levelled } from "../level";
import { KEEP as COVER_KEEP, probe, run, showChecked } from "../reel-page";
import { REELS } from "./reels";
import { FPS, OUT, REEL } from "./view";
import { GONE, overlayAt, overlayPage, show } from "./words";

/** Words may go lower than on a cover: the caption covers the last 270 px. */
const KEEP = { ...COVER_KEEP, bottom: 1650 };

const [name, store] = process.argv.slice(2);
const reel = REELS[name];
if (!reel) throw new Error(`edit: no reel "${name}"`);
if (store !== "instagram" && store !== "tiktok")
  throw new Error(`edit: "${store}" is not instagram or tiktok`);
const film = `${OUT}/${name}/film.mp4`,
  song = `${OUT}/${name}/song.wav`,
  out = `${OUT}/${name}/${name}-${store}.mp4`;
const frames = Math.round(reel.seconds * FPS);
const folder = mkdtempSync(path.join(tmpdir(), "plaza-january-"));
const at = (kind: string, f: number) =>
  `${folder}/${kind}-${String(f).padStart(5, "0")}.png`;
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
try {
  // The opening's window shows the film's own first frames.
  // prettier-ignore
  run("ffmpeg", ["-v", "error", "-y", "-i", film, "-frames:v", String(Math.ceil(GONE * FPS)), "-start_number", "0", `${folder}/film-%05d.png`]);
  const page = await browser.newPage({ viewport: REEL });
  await page.addInitScript("globalThis.__name = (f) => f");
  await showChecked(
    page,
    `${folder}/${name}.html`,
    overlayPage(reel, store),
    KEEP,
  );
  let last = "",
    png = Buffer.alloc(0) as Buffer;
  for (let f = 0; f < frames; f++) {
    const now = overlayAt(reel, f);
    if (now.opening)
      await page.evaluate(
        async (src) => {
          const shot = document.getElementById("shot") as HTMLImageElement;
          shot.src = src;
          await shot.decode();
        },
        `data:image/png;base64,${readFileSync(at("film", f)).toString("base64")}`,
      );
    if (JSON.stringify(now) !== last) {
      last = JSON.stringify(now);
      await page.evaluate(show, now);
      png = await page.screenshot({ omitBackground: true });
    }
    writeFileSync(at("over", f), png);
  }
  // prettier-ignore
  run("ffmpeg", [
    "-v", "error", "-y", "-i", film, "-framerate", String(FPS), "-i", `${folder}/over-%05d.png`, "-i", song,
    "-filter_complex", `[0:v]format=gbrp[f];[f][1:v]overlay=format=gbrp,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v];[2:a]${levelled(song, reel.seconds)}[a]`,
    "-map", "[v]", "-map", "[a]", "-frames:v", String(frames), "-t", String(reel.seconds), "-r", String(FPS),
    "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "16", "-maxrate", "16M", "-bufsize", "32M",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out,
  ]);
  console.log(out, JSON.stringify(probe(out)), run("md5sum", [out]).trim());
} finally {
  await browser.close();
  rmSync(folder, { recursive: true });
}
