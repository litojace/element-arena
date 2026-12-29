/**
 * Films one of the clips in tries.ts, without sound, at half size:
 *   npx tsx scripts/series/episodes/ep2/clips/film-clip.mts <folder> <clip> [frames a second]
 * Its frames stay in <folder>/<clip>/; the clip is <folder>/<clip>.mp4. With
 * fewer frames than 30 a second it is a first look.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import type { openClip } from "./clip-page";
import type { ClipName } from "./tries";

const [folder, name, fps = "30"] = process.argv.slice(2);
if (!folder || !name) throw new Error("Say a folder and a clip of tries.ts");
const frames = join(folder, name);
rmSync(frames, { recursive: true, force: true });
mkdirSync(frames, { recursive: true });
type Opened = { clip: Awaited<ReturnType<typeof openClip>> };
const wrong = await withServer(() =>
  withFilmPage(async (page) => {
    const seconds = await page.evaluate(
      async ({ module, fonts, name }) => {
        const { openClip } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./clip-page");
        (window as unknown as Opened).clip = await openClip(fonts, name);
        return (window as unknown as Opened).clip.seconds;
      },
      {
        module: moduleUrl("scripts/series/episodes/ep2/clips/clip-page.ts"),
        fonts: FONT_URLS,
        name: name as ClipName,
      },
    );
    const count = Math.round(seconds * Number(fps));
    let wrong = 0;
    for (let i = 0; i < count; i++) {
      const t = i / Number(fps),
        { url, faults } = await page.evaluate(
          (t) => (window as unknown as Opened).clip.frame(t),
          t,
        );
      writeFileSync(
        join(frames, `${String(i).padStart(4, "0")}.jpg`),
        Buffer.from(url.split(",")[1], "base64"),
      );
      for (const it of faults) console.log(`WRONG ${t.toFixed(2)} s: ${it}`);
      wrong += faults.length;
    }
    return wrong;
  }),
);
execFileSync("ffmpeg", [
  ...["-v", "error", "-y", "-framerate", fps],
  ...["-i", join(frames, "%04d.jpg")],
  ...["-vf", "scale=720:-2:in_range=full:out_range=tv,format=yuv420p"],
  ...["-c:v", "libx264", "-crf", "20", "-movflags", "+faststart"],
  join(folder, `${name}.mp4`),
]);
console.log(`${name}: ${wrong} wrong`);
if (wrong) process.exitCode = 1;
