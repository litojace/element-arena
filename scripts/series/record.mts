/**
 * Films the episode frame by frame and joins it with its sound:
 *   npx tsx scripts/series/record.mts <work folder> <out.mp4> [babble|words|blend]
 * Frames already in the work folder are kept, so a stopped run goes on where
 * it was; delete the folder's `frames` after changing the picture.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FPS } from "./engine/scene";
import { voiceStyleFrom } from "./engine/voice-style";
import { episode1 } from "./episodes/ep1/episode";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";

/** Pages filming side by side: no more, the machine is shared. */
const PAGES = 3;
const [work, out, voices] = process.argv.slice(2);
if (!work || !out) throw new Error("Say a work folder and the video to write");
const style = voiceStyleFrom(voices);
const { script, parts } = episode1(style);
const { seconds } = script;
const sound = join(work, "sound.wav");
if (!existsSync(sound))
  throw new Error(`${sound} is missing: run render-sound.mts ${work} first`);
const frames = join(work, "frames");
mkdirSync(frames, { recursive: true });

const total = Math.round(seconds * FPS);
const fileOf = (i: number) => join(frames, `${String(i).padStart(5, "0")}.jpg`);

/** The film in stretches no page finds long, each inside one scene. */
const STRETCH = 120;
const stretches = parts.flatMap(({ start, end }) => {
  const from = Math.round(start * FPS),
    to = Math.round(end * FPS),
    n = Math.ceil((to - from) / STRETCH);
  return Array.from({ length: n }, (_, i) => ({
    from: from + i * STRETCH,
    to: Math.min(to, from + (i + 1) * STRETCH),
  }));
});
/** One page: takes the next stretch nobody has, until none is left. */
const film = () =>
  withFilmPage(async (page) => {
    const camera = await openFilm(page, style);
    for (let s = stretches.shift(); s; s = stretches.shift()) {
      for (let i = s.from; i < s.to; i++) {
        if (existsSync(fileOf(i))) continue;
        const shot = await camera.frame(i / FPS, "image/jpeg");
        // Whole or not at all: a run stopped here leaves no half a frame.
        writeFileSync(`${fileOf(i)}.part`, shot);
        renameSync(`${fileOf(i)}.part`, fileOf(i));
      }
      console.log(`frames to ${s.to} of ${total}`);
    }
  });

await withServer(() => Promise.all(Array.from({ length: PAGES }, film)));
/** The video's share of a file that stays well under 50 MB, bits a second. */
const FILE_BITS = 45e6 * 8,
  SOUND_BITS = 192_000;
const videoBits = Math.min(9e6, FILE_BITS / seconds - SOUND_BITS);
const passes = join(work, "passes");
/** Twice over the frames: once to weigh them, once to write them. */
const encode = (pass: 1 | 2) =>
  execFileSync("ffmpeg", [
    ...["-v", "error", "-y"],
    ...["-framerate", String(FPS), "-i", join(frames, "%05d.jpg")],
    ...(pass === 2 ? ["-i", sound] : []),
    ...[
      "-vf",
      "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
    ],
    ...["-c:v", "libx264", "-preset", "slow", "-tune", "animation"],
    ...["-b:v", String(Math.round(videoBits))],
    ...["-pass", String(pass), "-passlogfile", passes],
    ...[
      "-colorspace",
      "bt709",
      "-color_primaries",
      "bt709",
      "-color_trc",
      "bt709",
    ],
    ...(pass === 1
      ? ["-f", "null", "-"]
      : [
          ...["-c:a", "aac", "-b:a", String(SOUND_BITS), "-t", String(seconds)],
          ...["-movflags", "+faststart", out],
        ]),
  ]);
encode(1);
encode(2);
console.log(`${out}: ${total} frames, ${seconds} s`);
