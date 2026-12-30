/**
 * Episode 1 with the library's everyday theme in place of its two bright
 * tunes, everything else as it is:
 *   npx tsx scripts/series/episodes/ep1/library-trial/render.mts <in> <out>
 * <in>: what render-sound.mts of episode 1's own branch wrote, and script.json
 * (seconds, music, and talks with their phrases on the film's clock).
 */
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { samples } from "../../../sound/dsp";
import { finish } from "../../../sound/finish";
import { dipsUnder, stepBack } from "../../../sound/give-way";
import { together, windows } from "../../../sound/heard";
import { playLibrary } from "../../../sound/library";
import { loudnessOf } from "../../../sound/loudness";
import type { Stereo } from "../../../sound/mix";
import {
  keepUnderPhrases,
  LIBRARY_GIVES_WAY,
  sayBeside,
} from "../../../sound/under-phrases";
import { readWav, writeWav } from "../../../sound/wav";
import { REPLACED, TRIAL_CUES } from "./cues";

interface Told {
  seconds: number;
  music: { piece: string; from: number; to: number }[];
  talks: {
    id: string;
    at: number;
    until: number;
    faint?: boolean;
    phrases: { from: number; to: number }[];
  }[];
}
const [from, to] = process.argv.slice(2);
if (!from || !to) throw new Error("Say the folder to read, and one to write");
mkdirSync(to, { recursive: true });
const film = JSON.parse(
    readFileSync(join(from, "script.json"), "utf8"),
  ) as Told,
  today = readWav(join(from, "stem-music.wav")),
  voice = readWav(join(from, "stem-voice.wav")),
  whole = readWav(join(from, "raw.wav")),
  phrases = film.talks.flatMap(({ id, phrases: all }) =>
    all.map((it) => ({ id, ...it })),
  );

const replaced = film.music.filter(({ piece }) => REPLACED.includes(piece));
if (replaced.length !== REPLACED.length)
  throw new Error(`Episode 1 doesn't play ${REPLACED.join(" and ")}`);
const inTrial = ({ from: at }: { from: number }) =>
  replaced.some((it) => at > it.from - 1 && at < it.to);
const old = today.map((ear) => {
  const only = new Float32Array(ear.length);
  for (const it of replaced)
    only.set(ear.subarray(samples(it.from), samples(it.to)), samples(it.from));
  return only;
}) as unknown as Stereo;

const music = playLibrary(TRIAL_CUES, film.seconds),
  talks = film.talks.map(({ at, until, faint }) => ({
    ...{ from: at, to: until, faint },
  }));
for (const ear of music) stepBack(ear, dipsUnder(talks, LIBRARY_GIVES_WAY));
const near = phrases.filter(inTrial),
  // (A copy: today's is only measured.)
  before = keepUnderPhrases(
    old.map((ear) => ear.slice()) as unknown as Stereo,
    voice,
    near,
  ),
  after = keepUnderPhrases(music, voice, near);

writeWav(join(to, "stem-music.wav"), music);
writeWav(
  join(to, "raw.wav"),
  whole.map((ear, side) =>
    ear.map((v, i) => v - old[side][i] + (music[side][i] ?? 0)),
  ) as unknown as Stereo,
);
finish(join(to, "raw.wav"), join(to, "sound.wav"));

console.log(`today, music beside each phrase (dB):\n${sayBeside(before)}`);
console.log(`the library:\n${sayBeside(after)}`);
for (const cue of TRIAL_CUES) {
  const loud = (it: Stereo) =>
    together(windows(it, cue.from, cue.to)).toFixed(1);
  console.log(
    `${cue.from}–${cue.to}: music today ${loud(old)}, the library ${loud(music)} dB`,
  );
}
console.log(
  `the film: today ${loudnessOf(join(from, "sound.wav"))} LUFS, the trial ${loudnessOf(join(to, "sound.wav"))} LUFS`,
);
if (after.some(({ tooNear }) => tooNear))
  throw new Error("The library is too near to a voice");
