/**
 * Episode 2 with the library's music:
 *   npx tsx scripts/series/episodes/ep2/sound/with-library.mts <folder>
 * writes sound.wav and its stems, and checks what a mix must keep: music
 * 12 dB under every phrase, cuts on the beat, silence round the knocks.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { takeOf } from "../../../engine/speech";
import { fromDb, RATE, samples } from "../../../sound/dsp";
import { finish } from "../../../sound/finish";
import { dipsUnder, stepBack } from "../../../sound/give-way";
import { together, windows } from "../../../sound/heard";
import { offBeat, playLibrary } from "../../../sound/library";
import { loudnessOf, TARGET } from "../../../sound/loudness";
import { mixScene, type Stereo } from "../../../sound/mix";
import { speakerFrom } from "../../../sound/takes";
import {
  keepUnderPhrases,
  LIBRARY_GIVES_WAY,
  sayBeside,
} from "../../../sound/under-phrases";
import { writeWav } from "../../../sound/wav";
import { soundOf } from "../../sound-of";
import { LAST_SHOT } from "../film/the-end";
import { theShot } from "../plan/timed";
import {
  dreadUnder,
  dreadUnderEye,
  LIBRARY_CUES,
  OWN_PIECES,
  THINNER,
} from "./library-cues";

/** The knocks, and the breath before them. */
const KNOCKS = { from: 53.47, to: 55.7 } as const;
const ON_BEAT_S = 0.012;

const folder = process.argv[2];
if (!folder) throw new Error("Say the folder to write the sound to");
mkdirSync(folder, { recursive: true });
const { script, takes } = await soundOf("ep2"),
  speak = speakerFrom(takes),
  own = script.music.filter(({ piece }) => piece in OWN_PIECES),
  sounds = script.sounds.flatMap((it) => {
    const thin = THINNER.find(
      ({ kind, from, to }) => it.kind === kind && it.at >= from && it.at < to,
    );
    if (!thin) return [it];
    const loud = (it.loud ?? 1) * fromDb(thin.db);
    return loud > 0 ? [{ ...it, loud }] : [];
  }),
  { stems } = mixScene({ ...script, sounds, music: own }, speak);

// Our own pieces have stepped back already; the library does now.
const ink = own.find(({ piece }) => piece === "ink-tune");
if (!ink) throw new Error("Episode 2 has no ink tune");
const freeze = theShot(LAST_SHOT).at;
const cues = [...LIBRARY_CUES, dreadUnder(ink.from), dreadUnderEye(freeze)],
  music = playLibrary(cues, script.seconds),
  talks = script.lines.map((line) => {
    const { sound, at } = speak(line);
    return { from: at, to: at + sound.length / RATE, faint: line.faint };
  });
for (const ear of music) stepBack(ear, dipsUnder(talks, LIBRARY_GIVES_WAY));
for (const { piece, from, to } of own) {
  const gain = fromDb(OWN_PIECES[piece]);
  music.forEach((ear, side) => {
    for (let i = samples(from); i < Math.min(samples(to), ear.length); i++)
      ear[i] += stems.music[side][i] * gain;
  });
}

const beside = keepUnderPhrases(
  music,
  stems.voice,
  script.lines.flatMap((line) =>
    takeOf(line).phrases.map(([a, b]) => ({
      ...{ id: line.id, from: line.at + a, to: line.at + b },
    })),
  ),
);

const whole = music.map((ear, side) =>
  ear.map(
    (v, i) =>
      v + stems.voice[side][i] + stems.sounds[side][i] + stems.beds[side][i],
  ),
) as unknown as Stereo;
for (const [name, stem] of Object.entries({ ...stems, music }))
  writeWav(join(folder, `stem-${name}.wav`), stem);
writeWav(join(folder, "raw.wav"), whole);
const out = join(folder, "sound.wav");
finish(join(folder, "raw.wav"), out);

const wrong: string[] = [];
console.log("music beside each phrase, where it is nearest (dB):");
console.log(sayBeside(beside));
for (const { id, from, db, tooNear } of beside)
  if (tooNear)
    wrong.push(`"${id}" at ${from.toFixed(1)}: music ${db.toFixed(1)}`);
console.log("each cue (dB RMS): whole, and where nobody speaks");
const speaking = (t: number) =>
    talks.some(({ from, to }) => t > from - 0.4 && t < to + 0.9),
  rms = (all: { db: number }[]) =>
    all.length ? together(all).toFixed(1) : "–";
for (const { from, to, name } of [
  ...cues.map((it) => ({ ...it, name: it.theme as string })),
  ...own.map((it) => ({ ...it, name: it.piece as string })),
].sort((a, b) => a.from - b.from)) {
  const all = windows(music, from, to);
  console.log(
    `  ${from.toFixed(2)}–${to.toFixed(2)} ${name.padEnd(10)} ${rms(all)}  ${rms(all.filter(({ t }) => !speaking(t)))}`,
  );
}
for (const cue of LIBRARY_CUES) {
  const ends = cue.starts + cue.to - cue.from;
  if (offBeat(cue, cue.starts) > ON_BEAT_S)
    wrong.push(`${cue.theme} at ${cue.from}: starts off the beat`);
  if (!cue.sinks && ends < 28.5 && offBeat(cue, ends) > ON_BEAT_S)
    wrong.push(`${cue.theme} at ${cue.from}: stops off the beat`);
}
const atKnocks = together(windows(music, KNOCKS.from, KNOCKS.to));
if (atKnocks > -90) wrong.push(`music round the knocks: ${atKnocks} dB`);
const lufs = loudnessOf(out);
console.log(`the film: ${lufs} LUFS`);
if (Math.abs(lufs - TARGET.lufs) > TARGET.within)
  wrong.push(`${lufs} LUFS, to be ${TARGET.lufs} ±${TARGET.within}`);
console.log(
  wrong.length ? `WRONG:\n${wrong.join("\n")}` : "all as it is to be",
);
process.exitCode = wrong.length ? 1 : 0;
