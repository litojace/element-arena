/**
 * Cuts the launch Reel (README.md here): each filmed shot in its band,
 * crossfaded, its line over it, the end card, then each version's sound
 * (mix.ts) levelled and faded out. Writes OUT/launch-reel-<version>.mp4, one
 * picture under each, and stops if one came out wrong.
 *
 *   PW_CHROMIUM=<chrome> npx tsx scripts/instagram/launch-reel/edit.ts
 *
 * KEEP_WORDS=1 and KEEP_PICTURE=1 keep the last run's, to try another mix.
 *
 * Run after record.spec.ts, fighters.spec.ts and sound.spec.ts.
 */
import { existsSync } from "node:fs";
import { COVER } from "../../tiktok/safe-zone";
import { levelled } from "../level";
import { probe, run } from "../reel-page";
import { WORDS, drawWords } from "./draw";
import { VERSION_NAMES } from "./hits";
import { mix } from "./mix";
import { FADE, FPS, OUT, PICTURE } from "./plan";
import { CUTS, TOTAL, TOTAL_FRAMES } from "./timing";

const SILENT_FILM = `${OUT}/picture.mp4`;
/** A line leaves before its shot does, and the next comes in after it. */
const LINE_FADE = 0.25;

for (const { shot } of CUTS)
  if (shot !== "end" && !existsSync(`${OUT}/raw/${shot}.mp4`))
    throw new Error(`launch-reel: ${OUT}/raw/${shot}.mp4 is not filmed yet`);

/** The whole picture, without sound. */
function cutPicture() {
  const still = (file: string, seconds: number) => [
    "-loop",
    "1",
    "-framerate",
    String(FPS),
    "-t",
    seconds.toFixed(3),
    "-i",
    file,
  ];
  const inputs: string[] = [];
  const chain: string[] = [];
  let n = 0;
  const add = (args: string[]) => (inputs.push(...args), n++);
  const even = `fps=${FPS},setsar=1,settb=1/${FPS}`;

  for (const { shot, frames, from } of CUTS) {
    const seconds = frames / FPS;
    if (shot === "end") {
      const film = add(["-i", `${WORDS}/end.mp4`]);
      chain.push(`[${film}:v]${even},format=yuv444p[${shot}]`);
      continue;
    }
    const band = add(still(`${WORDS}/band-${shot}.png`, seconds));
    const film = add(["-i", `${OUT}/raw/${shot}.mp4`]);
    chain.push(
      `[${film}:v]trim=start_frame=${from}:end_frame=${from + frames},setpts=PTS-STARTPTS,${even}[${shot}p]`,
      `[${band}:v]format=yuv444p[${shot}b]`,
      `[${shot}b][${shot}p]overlay=${PICTURE.x}:${PICTURE.y}:format=yuv444:shortest=1,${even}[${shot}]`,
    );
  }
  let shown: string = CUTS[0].shot;
  CUTS.slice(1).forEach((cut, i) => {
    const { shot } = cut;
    const start = cut.start / FPS;
    chain.push(
      `[${shown}][${shot}]xfade=transition=fade:duration=${FADE}:offset=${start.toFixed(3)}[x${i}]`,
    );
    shown = `x${i}`;
  });
  for (const cut of CUTS) {
    const { shot } = cut;
    if (shot === "end") continue;
    const start = cut.start / FPS;
    const seconds = cut.frames / FPS;
    const line = add(still(`${WORDS}/line-${shot}.png`, TOTAL));
    const from = start === 0 ? 0 : start + FADE;
    const to = start + seconds - FADE;
    const fades = [
      start === 0
        ? ""
        : `fade=t=in:st=${from.toFixed(3)}:d=${LINE_FADE}:alpha=1,`,
      `fade=t=out:st=${(to - LINE_FADE).toFixed(3)}:d=${LINE_FADE}:alpha=1`,
    ].join("");
    chain.push(
      `[${line}:v]format=yuva444p,${fades}[${shot}l]`,
      `[${shown}][${shot}l]overlay=0:0:format=yuv444:enable='between(t,${from.toFixed(3)},${to.toFixed(3)})'[${shot}w]`,
    );
    shown = `${shot}w`;
  }
  chain.push(`[${shown}]format=yuv420p[v]`);
  // prettier-ignore
  run("ffmpeg", [
    // A broken or half-written film stops the edit.
    "-v", "error", "-xerror", "-y", ...inputs,
    "-filter_complex", chain.join(";"), "-map", "[v]",
    "-frames:v", String(TOTAL_FRAMES), "-r", String(FPS),
    "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.1",
    "-preset", "slow", "-b:v", "6M", "-maxrate", "12M", "-bufsize", "12M",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    SILENT_FILM,
  ]);
}

/** The picture with one version's sound. */
function addSound(wav: string, video: string) {
  // prettier-ignore
  run("ffmpeg", [
    "-v", "error", "-xerror", "-y", "-i", SILENT_FILM, "-i", wav,
    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", levelled(wav, TOTAL),
    "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
    "-movflags", "+faststart", video,
  ]);
}

function check(video: string) {
  const out = probe(video);
  const v = out.streams.find((s) => s.codec_type === "video");
  const a = out.streams.find((s) => s.codec_type === "audio");
  const seconds = Number(out.format.duration);
  if (
    v?.codec_name !== "h264" ||
    v.width !== COVER.width ||
    v.height !== COVER.height ||
    v.pix_fmt !== "yuv420p" ||
    v.r_frame_rate !== `${FPS}/1` ||
    a?.codec_name !== "aac" ||
    Math.abs(seconds - TOTAL) > 0.1
  )
    throw new Error(
      `launch-reel: ${video} came out wrong: ${JSON.stringify(out)}`,
    );
  console.log(
    `${video}: ${v.width} x ${v.height}, ${v.r_frame_rate} fps, ${seconds.toFixed(2)} s`,
  );
}

if (!process.env.KEEP_WORDS) await drawWords();
if (!process.env.KEEP_PICTURE) cutPicture();
for (const c of CUTS)
  console.log(
    `  ${(c.start / FPS).toFixed(2)} to ${((c.start + c.frames) / FPS).toFixed(2)} s  ${c.shot}`,
  );
for (const version of VERSION_NAMES) {
  const video = `${OUT}/launch-reel-${version}.mp4`;
  addSound(mix(version), video);
  check(video);
}
