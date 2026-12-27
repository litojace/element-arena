/**
 * Films the scene frame by frame and joins it with its sound:
 *   npx tsx scripts/series/record.mts <work folder> <out.mp4> [babble|words|blend]
 * Frames already in the work folder are kept, so a stopped run goes on where
 * it was; delete the folder's `frames` after changing the picture.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FPS } from "./engine/scene";
import { voiceStyleFrom } from "./engine/voice-style";
import { firstKnock } from "./episodes/ep1/first-knock";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";

/** Pages filming side by side: no more, the machine is shared. */
const PAGES = 3;
const [work, out, voices] = process.argv.slice(2);
if (!work || !out) throw new Error("Say a work folder and the video to write");
const style = voiceStyleFrom(voices);
const { seconds } = firstKnock(style);
const sound = join(work, "sound.wav");
if (!existsSync(sound))
  throw new Error(`${sound} is missing: run render-sound.mts ${work} first`);
const frames = join(work, "frames");
mkdirSync(frames, { recursive: true });

const total = Math.round(seconds * FPS);
const fileOf = (i: number) => join(frames, `${String(i).padStart(5, "0")}.jpg`);

/** Films from `first` up to `end`, but for what is there already. */
const film = (first: number, end: number) =>
  withFilmPage(async (page) => {
    const camera = await openFilm(page, style);
    let last = -2;
    for (let i = first; i < end; i++) {
      if (existsSync(fileOf(i))) continue;
      const shot = await camera.frame(i / FPS, "image/jpeg", last !== i - 1);
      // Whole or not at all: a run stopped here leaves no half a frame.
      writeFileSync(`${fileOf(i)}.part`, shot);
      renameSync(`${fileOf(i)}.part`, fileOf(i));
      last = i;
    }
  });

await withServer(() =>
  Promise.all(
    Array.from({ length: PAGES }, (_, n) =>
      film(
        Math.round((total * n) / PAGES),
        Math.round((total * (n + 1)) / PAGES),
      ),
    ),
  ),
);
execFileSync("ffmpeg", [
  ...["-v", "error", "-y"],
  ...["-framerate", String(FPS), "-i", join(frames, "%05d.jpg")],
  ...["-i", sound],
  ...[
    "-vf",
    "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
  ],
  ...["-c:v", "libx264", "-preset", "slow", "-crf", "17"],
  ...[
    "-colorspace",
    "bt709",
    "-color_primaries",
    "bt709",
    "-color_trc",
    "bt709",
  ],
  ...["-c:a", "aac", "-b:a", "192k", "-t", String(seconds)],
  ...["-movflags", "+faststart", out],
]);
console.log(`${out}: ${total} frames, ${seconds} s`);
