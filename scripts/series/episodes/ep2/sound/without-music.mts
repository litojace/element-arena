/**
 * Episode 2's sound for music that comes from outside:
 *   npx tsx scripts/series/episodes/ep2/sound/without-music.mts <folder>
 * writes, each as long as the film and as loud as in it:
 *   no-music.wav   voices, effects, room, and Sloth Time's own falling tune
 *   signature.wav  only the closing signature, where it belongs
 *   talk.json      when somebody speaks, and how loud
 * and says how far under the voices today's score is.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { SceneScript } from "../../../engine/scene";
import { takeOf } from "../../../engine/speech";
import { finish } from "../../../sound/finish";
import { between, together, windows } from "../../../sound/heard";
import { RAISED_DB } from "../../../sound/loudness";
import { mixScene, type Stereo } from "../../../sound/mix";
import { speakerFrom } from "../../../sound/takes";
import { writeWav } from "../../../sound/wav";
import { soundOf } from "../../sound-of";

const SLOTH_TIME = "slow-fall",
  SIGNATURE = "tune-ends",
  /** Where words are understood, in Hz. */
  WORDS = { from: 300, to: 3000 } as const;

const folder = process.argv[2];
if (!folder) throw new Error("Say the folder to write the sound to");
mkdirSync(folder, { recursive: true });
const { script, takes } = await soundOf("ep2"),
  speak = speakerFrom(takes);

/** The film with these pieces of music alone. */
function withOnly(kept: string): SceneScript {
  const music = script.music.filter(({ piece }) => piece === kept);
  if (!music.length) throw new Error(`Episode 2 plays no "${kept}"`);
  return { ...script, music };
}
function write(name: string, sound: Stereo) {
  const raw = join(folder, `${name}-raw.wav`);
  writeWav(raw, sound);
  finish(raw, join(folder, `${name}.wav`));
}
write("no-music", mixScene(withOnly(SLOTH_TIME), speak).whole);
write("signature", mixScene(withOnly(SIGNATURE), speak).stems.music);

const { voice, music } = mixScene(script, speak).stems,
  inWords = (it: Stereo): Stereo => [
    between(it[0], WORDS.from, WORDS.to),
    between(it[1], WORDS.from, WORDS.to),
  ],
  [said, played] = [inWords(voice), inWords(music)];
const talk = script.lines.flatMap((line) =>
  takeOf(line).phrases.map(([a, b]) => {
    const from = line.at + a,
      to = line.at + b,
      loud = (it: Stereo) => together(windows(it, from, to));
    return {
      ...{ from: +from.toFixed(2), to: +to.toFixed(2), who: line.who },
      voiceDb: +(loud(voice) + RAISED_DB).toFixed(1),
      scoreUnderDb: loud(played) - loud(said),
      text: line.text,
    };
  }),
);
writeFileSync(
  join(folder, "talk.json"),
  JSON.stringify(
    talk.map(({ scoreUnderDb: _, ...it }) => it),
    null,
    1,
  ),
);
const scored = talk
  .map(({ scoreUnderDb }) => scoreUnderDb)
  .filter((db) => db > -60)
  .sort((a, b) => a - b);
console.log(
  `${talk.length} phrases, ${scored.length} with today's score under them: ${scored[0].toFixed(1)} to ${scored.at(-1)!.toFixed(1)} dB beside the voice, the middle one ${scored[scored.length >> 1].toFixed(1)}`,
);
