/**
 * Every line against the others and against what is behind it, as a phone's
 * speaker gives them:
 *   npx tsx scripts/series/check-voices.mts <work folder> [<its folder before>] [--episode ep2]
 * In dB: how loud a line is, how far that is from its speaker's usual, and how
 * far it stands over rain, music and sounds together where speech lives. Fails
 * if a line is quieter than its speaker's others, or is not clear.
 */
import { join } from "node:path";
import { parseArgs } from "node:util";
import { soundOf } from "./episodes/sound-of";
import { besideSpoken } from "./sound/voices";
import { RATE } from "./sound/dsp";
import { between, onPhone, SPEECH, together, windows } from "./sound/heard";
import type { Stereo } from "./sound/mix";
import { speakerFrom } from "./sound/takes";
import { readWav } from "./sound/wav";

const { positionals, values } = parseArgs({
  ...{ allowPositionals: true },
  options: { episode: { type: "string", default: "ep1" } },
});
const [work, before] = positionals;
if (!work) throw new Error("Say the folder render-sound.mts wrote to");
/** A line may be this much quieter than its speaker's usual, in dB. */
const QUIETER = 2;
/** And stands at least this far over all the rest where speech lives. */
const OVER = 8;
/** What is this far under a line's loudest is a breath between its words. */
const BREATH = 18;

const { script, takes } = await soundOf(values.episode),
  { lines, seconds } = script,
  speak = speakerFrom(takes);
const each = (
  ears: Stereo,
  how: (ear: Float32Array) => Float32Array,
): Stereo => [how(ears[0]), how(ears[1])];
const inSpeech = (ear: Float32Array) =>
  between(onPhone(ear), SPEECH.from, SPEECH.to);

/** Every line of the sound in `folder`. */
function measure(folder: string) {
  const track = (name: string) => readWav(join(folder, `${name}.wav`));
  const [voice, ...behind] = ["voice", "music", "sounds", "beds"].map((name) =>
    track(`stem-${name}`),
  );
  // What leveling and limiting made of the whole, each moment.
  const [raw, whole] = ["raw", "sound"].map((name) =>
    windows(track(name), 0, seconds),
  );
  const rest = [0, 1].map((side) =>
    behind[0][side].map((v, i) => v + behind[1][side][i] + behind[2][side][i]),
  ) as unknown as Stereo;
  const all = windows(each(voice, onPhone), 0, seconds).map((w, i) => ({
      ...w,
      db: w.db + whole[i].db - raw[i].db,
    })),
    speech = windows(each(voice, inSpeech), 0, seconds),
    under = windows(each(rest, inSpeech), 0, seconds);
  return lines.map((line) => {
    const { sound, at } = speak(line);
    const near = all
      .map((w, i) => ({ ...w, i }))
      .filter((w) => w.t >= at && w.t < at + sound.length / RATE);
    const top = Math.max(...near.map((w) => w.db));
    const said = near.filter((w) => w.db > top - BREATH);
    const loud = together(said);
    return {
      line,
      loud,
      /** As if it were simply spoken. */
      level: loud - besideSpoken(line),
      over:
        together(said.map((w) => speech[w.i])) -
        together(said.map((w) => under[w.i])),
    };
  });
}
const middle = (list: readonly number[]) =>
  [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

const now = measure(work),
  then = before ? measure(before) : undefined;
let broken = 0;
for (const [i, { line, loud, level, over }] of now.entries()) {
  const usual = middle(
    now.filter((l) => l.line.who === line.who).map((l) => l.level),
  );
  const faults = [
    level < usual - QUIETER && "is quieter than its speaker's others",
    over < OVER && "is not clear",
  ].filter(Boolean);
  broken += faults.length;
  const was = then?.[i];
  console.log(
    `${faults.length ? "BROKEN" : "ok    "} ${line.at.toFixed(1).padStart(5)} ${line.who.padEnd(8)} ${loud.toFixed(1)} dB, ${(level - usual).toFixed(1).padStart(4)} to usual, over the rest ${over.toFixed(1).padStart(4)}${was ? ` (was ${was.loud.toFixed(1)}, ${was.over.toFixed(1)})` : ""}  ${line.text}${faults.map((f) => `; ${f}`).join("")}`,
  );
}
console.log(
  `least clear: ${[...now]
    .sort((a, b) => a.over - b.over)
    .slice(0, 3)
    .map((l) => `"${l.line.text}" ${l.over.toFixed(1)}`)
    .join(", ")}`,
);
if (broken) process.exitCode = 1;
