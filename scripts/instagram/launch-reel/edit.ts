/**
 * Cuts the launch Reel (README.md here): each filmed shot in its band,
 * crossfaded, its line over it, the end card, and the sound levelled and
 * faded out. Writes OUT/launch-reel.mp4 and stops if it came out wrong.
 *
 *   PW_CHROMIUM=<chrome> npx tsx scripts/instagram/launch-reel/edit.ts
 *
 * Run after record.spec.ts, fighters.spec.ts and sound.spec.ts.
 */
import { existsSync } from "node:fs";
import { COVER } from "../../tiktok/safe-zone";
import { probe, run } from "../reel-page";
import { WORDS, drawWords } from "./draw";
import { FADE, FPS, OUT, PICTURE } from "./plan";
import { CUTS, TOTAL } from "./timing";

const VIDEO = `${OUT}/launch-reel.mp4`;
/** The sound's end, and its level: Instagram's usual, peaks kept clear. */
const SOUND = { fade: 2, lufs: -14, peak: -1.5 };
/** A line leaves before its shot does, and the next comes in after it. */
const LINE_FADE = 0.25;

for (const { shot } of CUTS)
  if (shot !== "end" && !existsSync(`${OUT}/raw/${shot}.mp4`))
    throw new Error(`launch-reel: ${OUT}/raw/${shot}.mp4 is not filmed yet`);

/** The rendered sound's loudness after `chain`, in LUFS. */
function loudness(chain: string) {
  // prettier-ignore
  const log = run("sh", ["-c", `ffmpeg -hide_banner -nostats -i ${OUT}/sound.wav -af "${chain},ebur128=framelog=quiet" -f null - 2>&1`]);
  const found = [...log.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1);
  if (!found) throw new Error(`launch-reel: no loudness from ffmpeg:\n${log}`);
  return Number(found[1]);
}

/**
 * The loudest ultimate held nearer the rest, one gain for the whole Reel,
 * peaks kept under the ceiling, and the fade out. The limiter takes a
 * little loudness back, so the gain is set in two steps.
 */
function soundChain() {
  const even = "acompressor=threshold=-22dB:ratio=3:attack=8:release=250";
  const fade = `afade=t=in:d=0.02,afade=t=out:st=${(TOTAL - SOUND.fade).toFixed(3)}:d=${SOUND.fade}`;
  const ceiling = (10 ** ((SOUND.peak - 0.5) / 20)).toFixed(4);
  const at = (gain: number) =>
    `${even},volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=${ceiling}:attack=2:release=80:level=false,aresample=48000,${fade}`;
  let gain = 0;
  for (let i = 0; i < 3; i++) gain += SOUND.lufs - loudness(at(gain));
  return at(gain);
}

function edit() {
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

  for (const { shot, seconds } of CUTS) {
    if (shot === "end") {
      const film = add(["-i", `${WORDS}/end.mp4`]);
      chain.push(`[${film}:v]${even},format=yuv444p[${shot}]`);
      continue;
    }
    const band = add(still(`${WORDS}/band-${shot}.png`, seconds));
    const film = add(["-i", `${OUT}/raw/${shot}.mp4`]);
    chain.push(
      `[${film}:v]trim=0:${seconds},setpts=PTS-STARTPTS,${even}[${shot}p]`,
      `[${band}:v]format=yuv444p[${shot}b]`,
      `[${shot}b][${shot}p]overlay=${PICTURE.x}:${PICTURE.y}:format=yuv444:shortest=1,${even}[${shot}]`,
    );
  }
  let shown: string = CUTS[0].shot;
  CUTS.slice(1).forEach(({ shot, start }, i) => {
    chain.push(
      `[${shown}][${shot}]xfade=transition=fade:duration=${FADE}:offset=${start.toFixed(3)}[x${i}]`,
    );
    shown = `x${i}`;
  });
  for (const { shot, start, seconds } of CUTS) {
    if (shot === "end") continue;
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
  const sound = add(["-i", `${OUT}/sound.wav`]);
  chain.push(`[${shown}]format=yuv420p[v]`, `[${sound}:a]${soundChain()}[a]`);
  // prettier-ignore
  run("ffmpeg", [
    // A broken or half-written film stops the edit.
    "-v", "error", "-xerror", "-y", ...inputs,
    "-filter_complex", chain.join(";"), "-map", "[v]", "-map", "[a]",
    "-t", TOTAL.toFixed(3), "-r", String(FPS),
    "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.1",
    "-preset", "medium", "-crf", "17", "-maxrate", "20M", "-bufsize", "30M",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
    "-movflags", "+faststart", VIDEO,
  ]);
}

function check() {
  const out = probe(VIDEO);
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
      `launch-reel: ${VIDEO} came out wrong: ${JSON.stringify(out)}`,
    );
  console.log(
    `${VIDEO}: ${v.width} x ${v.height}, ${v.r_frame_rate} fps, ${seconds.toFixed(2)} s`,
  );
  for (const c of CUTS)
    console.log(
      `  ${c.start.toFixed(1)} to ${(c.start + c.seconds).toFixed(1)} s  ${c.shot}`,
    );
}

if (!process.env.KEEP_WORDS) await drawWords();
edit();
check();
