/**
 * Makes the episode's sound:
 *   npx tsx scripts/series/render-sound.mts <folder> [ep1 | ep2]
 * writes `sound.wav`, leveled for a phone's feed, and each stem on its own.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { soundOf } from "./episodes/sound-of";
import { speakerFrom } from "./sound/takes";
import { finish } from "./sound/finish";
import { loudnessOf, RAISED_DB, TARGET } from "./sound/loudness";
import { mixScene, STEMS } from "./sound/mix";
import { writeWav } from "./sound/wav";

const [folder, episode = "ep1"] = process.argv.slice(2);
if (!folder) throw new Error("Say the folder to write the sound to");
mkdirSync(folder, { recursive: true });
const { script, takes } = await soundOf(episode),
  { whole, stems } = mixScene(script, speakerFrom(takes));
for (const stem of STEMS)
  writeWav(join(folder, `stem-${stem}.wav`), stems[stem]);
const raw = join(folder, "raw.wav");
writeWav(raw, whole);

const out = join(folder, "sound.wav");
finish(raw, out);
const lufs = loudnessOf(out);
console.log(`${out}: ${lufs} LUFS (raised ${RAISED_DB} dB)`);
if (Math.abs(lufs - TARGET.lufs) > TARGET.within)
  throw new Error(
    `${out}: ${lufs} LUFS, to be ${TARGET.lufs}: change RAISED_DB in sound/loudness.ts`,
  );
