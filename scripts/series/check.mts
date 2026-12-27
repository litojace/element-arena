/**
 * Measures a finished video against the series' rules:
 *   npx tsx scripts/series/check.mts <work folder> <video.mp4> [style]
 * The work folder holds the stems render-sound.mts wrote. Prints one line a
 * rule and fails if one is broken. It can't tell whether it sounds good.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { statSync } from "node:fs";
import { join } from "node:path";
import { FPS } from "./engine/scene";
import { voiceStyleFrom } from "./engine/voice-style";
import { firstKnock } from "./episodes/ep1/first-knock";
import { RATE, samples } from "./sound/dsp";
import { readWav } from "./sound/wav";

const [work, video, voices] = process.argv.slice(2);
if (!work || !video) throw new Error("Say the work folder and the video");
const script = firstKnock(voiceStyleFrom(voices));
const BUFFER = 1 << 28;
let broken = 0;
function rule(name: string, ok: boolean, measured: string) {
  if (!ok) broken++;
  console.log(`${ok ? "ok    " : "BROKEN"} ${name}: ${measured}`);
}
const db = (v: number) => 20 * Math.log10(Math.max(v, 1e-9));
const loudest = (x: Float32Array, from: number, to: number) => {
  let top = 0;
  for (let i = samples(from); i < Math.min(samples(to), x.length); i++)
    top = Math.max(top, Math.abs(x[i]));
  return top;
};
/** The first moment after `from` that is louder than `over`. */
const firstOver = (x: Float32Array, from: number, over: number) => {
  for (let i = samples(from); i < x.length; i++)
    if (Math.abs(x[i]) > over) return i / RATE;
  return NaN;
};

function checkFile() {
  const probe = JSON.parse(
    execFileSync(
      "ffprobe",
      ["-v", "error", "-of", "json", "-show_streams", "-show_format", video],
      { encoding: "utf8" },
    ),
  );
  const v = probe.streams.find((s: any) => s.codec_type === "video");
  const seconds = Number(probe.format.duration);
  rule(
    "size of the picture",
    v.width === 1080 && v.height === 1920 && v.r_frame_rate === `${FPS}/1`,
    `${v.width}x${v.height} at ${v.r_frame_rate}`,
  );
  rule(
    "length",
    Math.abs(seconds - script.seconds) < 0.06 &&
      Number(v.nb_frames) === script.seconds * FPS,
    `${seconds} s, ${v.nb_frames} frames`,
  );
  const mb = statSync(video).size / 1e6;
  rule("weight under 50 MB", mb < 50, `${mb.toFixed(1)} MB`);
}
function checkLoudness() {
  const { stderr } = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-nostats", "-i", video, "-vn"].concat([
      ...["-af", "ebur128=peak=true", "-f", "null", "-"],
    ]),
    { encoding: "utf8" },
  );
  const end = stderr.slice(stderr.lastIndexOf("Summary"));
  const read = (r: RegExp) => Number(r.exec(end)?.[1] ?? NaN);
  const lufs = read(/I:\s+(-?[\d.]+) LUFS/),
    peak = read(/Peak:\s+(-?[\d.]+) dBFS/);
  rule("loudness -18 to -14 LUFS", lufs >= -18 && lufs <= -14, `${lufs} LUFS`);
  rule("true peak under -1 dB", peak <= -1, `${peak} dB`);
}
/** The music's own track is empty whenever it should not be playing. */
function checkMusic() {
  const [music] = readWav(join(work, "stem-music.wav"));
  let from = 0;
  const quiet: [number, number][] = [];
  for (const m of [...script.music].sort((a, b) => a.from - b.from)) {
    if (m.from > from) quiet.push([from, m.from]);
    from = m.to;
  }
  // The room's echo of the last note is under the rain in a quarter second.
  for (const [a, b] of quiet) {
    const top = db(loudest(music, a + 0.25, b));
    rule(`no music ${a} to ${b} s`, top < -70, `loudest ${top.toFixed(0)} dB`);
  }
  for (const s of script.sounds.filter((s) => s.kind === "box-knock")) {
    const top = db(loudest(music, s.at - 1, s.at + 1));
    rule(
      `no music at the knock at ${s.at} s`,
      top < -90,
      `${top.toFixed(0)} dB`,
    );
  }
}
/** Each voice starts when its caption does (two scream as one: the first). */
function checkVoices() {
  const [voice] = readWav(join(work, "stem-voice.wav"));
  for (const line of [...script.lines, script.screams[0]]) {
    const late = firstOver(voice, line.at - 0.05, 0.02) - line.at;
    rule(
      `"${line.text || line.id}" with its caption`,
      Math.abs(late) < 0.08,
      `voice ${(late * 1000).toFixed(0)} ms after`,
    );
  }
}
/** Sight and sound together in the finished file, by the knock and the dark. */
function decode() {
  const raw = execFileSync(
    "ffmpeg",
    ["-v", "error", "-i", video, "-vf", "scale=54:96,format=gray"].concat([
      ...["-f", "rawvideo", "-"],
    ]),
    { maxBuffer: BUFFER },
  );
  const size = 54 * 96;
  const bright = Array.from({ length: raw.length / size }, (_, i) => {
    let sum = 0;
    for (const v of raw.subarray(i * size, (i + 1) * size)) sum += v;
    return sum / size / 255;
  });
  const pcm = execFileSync(
    "ffmpeg",
    ["-v", "error", "-i", video, "-vn", "-ac", "1"].concat([
      ...["-ar", String(RATE), "-f", "f32le", "-"],
    ]),
    { maxBuffer: BUFFER },
  );
  const heard = new Float32Array(
    pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.length),
  );
  return { bright, heard };
}
function checkTogether() {
  const { bright, heard } = decode();
  const knock = script.sounds.find((s) => s.kind === "box-knock")!.at;
  const out = script.sounds.find((s) => s.kind === "lamp-out")!.at;
  const hit = firstOver(heard, knock - 0.3, 0.25);
  rule(
    "the knock is heard on time",
    Math.abs(hit - knock) < 0.03,
    `${hit.toFixed(3)} s, meant for ${knock} s`,
  );
  const lit = bright[Math.round(knock * FPS)];
  const dark = bright.findIndex((b, i) => i > knock * FPS && b < lit / 2) / FPS;
  rule(
    "the light goes with its sound",
    Math.abs(dark - out) < 0.12,
    `half dark at ${dark.toFixed(2)} s, sound at ${out} s`,
  );
  // A flash: the whole picture up a tenth and down again (or the reverse).
  const turns: number[] = [];
  let anchor = bright[0],
    way = 0;
  bright.forEach((b, i) => {
    const step = Math.sign(b - anchor);
    if (step === way)
      anchor = way > 0 ? Math.max(anchor, b) : Math.min(anchor, b);
    if (Math.abs(b - anchor) >= 0.1) {
      if (way && step !== way) turns.push(i / FPS);
      way = step;
      anchor = b;
    }
  });
  const inOneSecond = Math.max(
    0,
    ...turns.map((t) => turns.filter((u) => u >= t && u < t + 1).length),
  );
  rule(
    "under 3 flashes a second",
    inOneSecond < 6,
    `${inOneSecond} turns of light in the busiest second`,
  );
}

checkFile();
checkLoudness();
checkMusic();
checkVoices();
checkTogether();
if (broken) {
  console.error(`${broken} rules broken`);
  process.exit(1);
}
