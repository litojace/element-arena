/**
 * Films the episode frame by frame and joins it with its sound:
 *   npx tsx scripts/series/record.mts <work folder> <out.mp4> [from-to]
 * With "20-46" it films only those seconds of it, for a clip.
 * A stopped run goes on where it was: frames in the work folder are kept as
 * long as the code that drew them is unchanged (frame-stamps.ts).
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { codeStamp, openStamps } from "./frame-stamps";
import { openFilm } from "./open-film";
import { ROOT, withFilmPage, withServer } from "./page";
import { stretchesOf } from "./stretches";

/** Pages filming side by side: no more, the machine is shared. */
const PAGES = 3;
const [work, out, only] = process.argv.slice(2);
if (!work || !out) throw new Error("Say a work folder and the video to write");
const { script, parts } = EPISODE_1;
/** The seconds of the film that are asked for: all of it, or a clip. */
function askedFor(clip: string | undefined) {
  if (!clip) return { from: 0, to: script.seconds };
  const [from, to] = clip.split("-").map(Number);
  if (!(from >= 0 && from < to && to <= script.seconds))
    throw new Error(`No clip "${clip}" in a film of ${script.seconds} s`);
  return { from, to };
}
const asked = askedFor(only);
const seconds = asked.to - asked.from;
const first = Math.round(asked.from * FPS),
  end = Math.round(asked.to * FPS);
const sound = join(work, "sound.wav");
if (!existsSync(sound))
  throw new Error(`${sound} is missing: run render-sound.mts ${work} first`);
const frames = join(work, "frames");
mkdirSync(frames, { recursive: true });

const fileOf = (i: number) => join(frames, `${String(i).padStart(5, "0")}.jpg`);

const code = codeStamp(ROOT),
  stamps = openStamps(work);
const stretches = stretchesOf(parts, first, end);
/** One page: takes the next stretch nobody has, until none is left. */
const film = () =>
  withFilmPage(async (page) => {
    const camera = await openFilm(page);
    for (let s = stretches.shift(); s; s = stretches.shift()) {
      for (let i = s.from; i < s.to; i++) {
        if (existsSync(fileOf(i)) && stamps.isBy(i, code)) continue;
        const shot = await camera.frame(i / FPS, "image/jpeg");
        // Whole or not at all: a run stopped here leaves no half a frame.
        writeFileSync(`${fileOf(i)}.part`, shot);
        renameSync(`${fileOf(i)}.part`, fileOf(i));
        stamps.mark(i, code);
      }
      stamps.save();
      console.log(`frames to ${s.to} of ${end}`);
    }
  });

await withServer(() => Promise.all(Array.from({ length: PAGES }, film)));
if (codeStamp(ROOT) !== code)
  throw new Error("The code changed while it was filmed: run this again");
/** The video's share of a file that stays well under 50 MB, bits a second. */
const FILE_BITS = 45e6 * 8,
  SOUND_BITS = 192_000;
const videoBits = Math.min(9e6, FILE_BITS / seconds - SOUND_BITS);
const passes = join(work, "passes");
/** Twice over the frames: once to weigh them, once to write them. */
const encode = (pass: 1 | 2) =>
  execFileSync("ffmpeg", [
    ...["-v", "error", "-y"],
    ...["-framerate", String(FPS), "-start_number", String(first)],
    ...["-i", join(frames, "%05d.jpg")],
    ...(pass === 2 ? ["-ss", String(asked.from), "-i", sound] : []),
    ...["-frames:v", String(end - first)],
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
console.log(`${out}: ${end - first} frames, ${seconds} s`);
