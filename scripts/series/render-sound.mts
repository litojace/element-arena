/**
 * Makes the episode's sound:
 *   npx tsx scripts/series/render-sound.mts <folder> [babble|words|blend]
 * writes `sound.wav`, leveled for a phone's feed, and each stem on its own.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { voiceStyleFrom } from "./engine/voice-style";
import { episode1 } from "./episodes/ep1/episode";
import { fileURLToPath } from "node:url";
import { speakerFor } from "./sound/takes";
import { RATE } from "./sound/dsp";
import { mixScene, STEMS } from "./sound/mix";
import { writeWav } from "./sound/wav";

/** Loudness of the whole (LUFS), and the peak nothing passes (dBFS). */
const TARGET_LUFS = -16;
const CEILING_DB = -3;

const TAKES = fileURLToPath(new URL("./episodes/ep1/takes", import.meta.url));

const [folder, voices] = process.argv.slice(2);
if (!folder) throw new Error("Say the folder to write the sound to");
const style = voiceStyleFrom(voices);
mkdirSync(folder, { recursive: true });
const { whole, stems } = mixScene(
  episode1(style).script,
  speakerFor(style, TAKES),
);
for (const stem of STEMS)
  writeWav(join(folder, `stem-${stem}.wav`), stems[stem]);
const raw = join(folder, "raw.wav");
writeWav(raw, whole);

function loudnessOf(file: string) {
  const { stderr } = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-nostats",
      "-i",
      file,
      "-af",
      "ebur128",
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8" },
  );
  const lufs = [...stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)?.[1];
  if (!lufs) throw new Error(`${file}: ffmpeg measured no loudness`);
  return Number(lufs);
}
const gain = TARGET_LUFS - loudnessOf(raw);
const out = join(folder, "sound.wav");
execFileSync("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-i",
  raw,
  "-af",
  [
    `volume=${gain.toFixed(2)}dB`,
    // Limited four times as fine, so no peak hides between two samples.
    `aresample=${RATE * 4}`,
    `alimiter=limit=${CEILING_DB}dB:attack=2:release=60:level=false`,
    `aresample=${RATE}`,
  ].join(","),
  "-c:a",
  "pcm_f32le",
  out,
]);
console.log(`${out}: ${loudnessOf(out)} LUFS (raised ${gain.toFixed(1)} dB)`);
