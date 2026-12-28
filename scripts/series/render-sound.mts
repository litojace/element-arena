/**
 * Makes the episode's sound:
 *   npx tsx scripts/series/render-sound.mts <folder>
 * writes `sound.wav`, leveled for a phone's feed, and each stem on its own.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { fileURLToPath } from "node:url";
import { speakerFrom } from "./sound/takes";
import { RATE } from "./sound/dsp";
import { loudnessOf, RAISED_DB, TARGET } from "./sound/loudness";
import { mixScene, STEMS } from "./sound/mix";
import { writeWav } from "./sound/wav";

/** The peak nothing passes (dBFS). */
const CEILING_DB = -3;

const TAKES = fileURLToPath(new URL("./episodes/ep1/takes", import.meta.url));

const [folder] = process.argv.slice(2);
if (!folder) throw new Error("Say the folder to write the sound to");
mkdirSync(folder, { recursive: true });
const { whole, stems } = mixScene(EPISODE_1.script, speakerFrom(TAKES));
for (const stem of STEMS)
  writeWav(join(folder, `stem-${stem}.wav`), stems[stem]);
const raw = join(folder, "raw.wav");
writeWav(raw, whole);

const out = join(folder, "sound.wav");
execFileSync("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-i",
  raw,
  "-af",
  [
    `volume=${RAISED_DB}dB`,
    // Limited four times as fine, so no peak hides between two samples.
    `aresample=${RATE * 4}`,
    `alimiter=limit=${CEILING_DB}dB:attack=2:release=60:level=false`,
    `aresample=${RATE}`,
  ].join(","),
  "-c:a",
  "pcm_f32le",
  out,
]);
const lufs = loudnessOf(out);
console.log(`${out}: ${lufs} LUFS (raised ${RAISED_DB} dB)`);
if (Math.abs(lufs - TARGET.lufs) > TARGET.within)
  throw new Error(
    `${out}: ${lufs} LUFS, to be ${TARGET.lufs}: change RAISED_DB in sound/loudness.ts`,
  );
