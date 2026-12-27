/**
 * Cuts a 2.0 Reel (README.md here): its films joined by short crossfades,
 * its lines faded in and out over them, its end card, and its sound if it is
 * rendered. Writes OUT/<reel>.mp4 and stops if it came out wrong.
 *
 *   npx tsx scripts/instagram/reels-2-0/edit.ts <reel>
 */
import { existsSync } from "node:fs";
import { levelled } from "../level";
import { probe, run } from "../reel-page";
import { mix } from "./mix";
import { FPS, OUT, REEL } from "./plan";
import { EDITS } from "./trials";
import { END, cutsOf, framesOf } from "./timing";
import { linePicture } from "./words";

/** A line fades this long (s), once its shots are fully in. */
const LINE_FADE = 0.2;

const name = process.argv[2];
const reel = EDITS[name];
if (!reel) throw new Error(`edit: no Reel "${name}" in reels.ts`);
const cuts = cutsOf(reel);
const total = framesOf(cuts) / FPS;

/** How many frames a film really has. */
const framesIn = (file: string) =>
  Number(
    // prettier-ignore
    run("ffprobe", ["-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", file]),
  );

const inputs: string[] = [];
const chain: string[] = [];
let n = 0;
const add = (...args: string[]) => (inputs.push(...args), n++);

cuts.forEach(({ film, from, frames }, i) => {
  const file =
    film === END ? `${OUT}/words/${name}-end.mp4` : `${OUT}/raw/${film}.mp4`;
  if (!existsSync(file)) throw new Error(`edit: ${file} is not made yet`);
  const has = framesIn(file);
  if (has < from + frames)
    throw new Error(
      `edit: ${file} has ${has} frames, and the Reel shows up to its frame ${from + frames}`,
    );
  const input = add("-i", file);
  chain.push(
    `[${input}:v]trim=start_frame=${from}:end_frame=${from + frames},setpts=PTS-STARTPTS,fps=${FPS},setsar=1,settb=1/${FPS},format=yuv444p[s${i}]`,
  );
});
let shown = "s0";
cuts.slice(1).forEach(({ start, fade }, k) => {
  chain.push(
    fade
      ? `[${shown}][s${k + 1}]xfade=transition=fade:duration=${fade / FPS}:offset=${start / FPS}[x${k}]`
      : `[${shown}][s${k + 1}]concat=n=2:v=1:a=0,settb=1/${FPS}[x${k}]`,
  );
  shown = `x${k}`;
});
reel.lines.forEach(
  ({ on: [first, last], behind, after: late = 0, stays, snaps }, k) => {
    if (behind) return;
    // On a cut a line comes and goes with its shots; in a crossfade it fades,
    // in once its shot is fully there and out before the next begins.
    const a = cuts[first],
      b = cuts[last],
      after = cuts[last + 1]?.fade ?? 0;
    const opens = a.start + a.fade + Math.round(late * FPS);
    const from = opens / FPS;
    const goes = b.start + b.frames - after;
    const until = stays
      ? Math.min(goes, opens + Math.round(stays * FPS))
      : goes;
    const fades = [
      !snaps &&
        (a.fade || late) &&
        `fade=t=in:st=${from}:d=${LINE_FADE}:alpha=1`,
      !snaps &&
        (after || until < goes) &&
        `fade=t=out:st=${until / FPS - LINE_FADE}:d=${LINE_FADE}:alpha=1`,
    ].filter(Boolean);
    // prettier-ignore
    const line = add("-loop", "1", "-framerate", String(FPS), "-t", String(total), "-i", `${OUT}/words/${linePicture(name, k)}.png`);
    chain.push(
      `[${line}:v]${["format=yuva444p", ...fades].join(",")}[l${k}]`,
      `[${shown}][l${k}]overlay=0:0:format=yuv444:enable='between(n,${opens},${until - 1})'[w${k}]`,
    );
    shown = `w${k}`;
  },
);
chain.push(`[${shown}]format=yuv420p[v]`);

const sound = existsSync(`${OUT}/sound/${name}-song.wav`);
const wav = sound ? mix(name, reel) : "";
const video = `${OUT}/${name}.mp4`;
// prettier-ignore
run("ffmpeg", [
  "-v", "error", "-xerror", "-y", ...inputs, ...(sound ? ["-i", wav] : []),
  "-filter_complex", chain.join(";"), "-map", "[v]",
  ...(sound ? ["-map", `${n}:a`, "-af", levelled(wav, total), "-c:a", "aac", "-b:a", "256k", "-ar", "48000"] : []),
  "-frames:v", String(framesOf(cuts)), "-r", String(FPS),
  "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.1", "-preset", "slow", "-crf", "16", "-maxrate", "16M", "-bufsize", "16M",
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", video,
]);

const out = probe(video);
const v = out.streams.find((s) => s.codec_type === "video");
if (
  v?.width !== REEL.width ||
  v.height !== REEL.height ||
  v.pix_fmt !== "yuv420p" ||
  v.r_frame_rate !== `${FPS}/1` ||
  Math.abs(Number(out.format.duration) - total) > 0.1
)
  throw new Error(`edit: ${video} came out wrong: ${JSON.stringify(out)}`);
for (const c of cuts)
  console.log(
    `  ${(c.start / FPS).toFixed(2)} to ${((c.start + c.frames) / FPS).toFixed(2)} s  ${c.film}`,
  );
console.log(`${video}: ${total.toFixed(2)} s, ${sound ? "with" : "no"} sound`);
