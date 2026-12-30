/**
 * Episode 2 with the library's music:
 *   npx tsx scripts/series/episodes/ep2/sound/with-library.mts <folder>
 * writes sound.wav and stem-music.wav, and checks what a mix must keep: music
 * 12 dB under every phrase, cuts on the beat, silence round the knocks.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { takeOf } from "../../../engine/speech";
import { fromDb, RATE, samples } from "../../../sound/dsp";
import { finish } from "../../../sound/finish";
import { dipsUnder, stepBack, type Dip } from "../../../sound/give-way";
import { between, together, windows } from "../../../sound/heard";
import { offBeat, playLibrary } from "../../../sound/library";
import { loudnessOf, TARGET } from "../../../sound/loudness";
import { mixScene, type Stereo } from "../../../sound/mix";
import { speakerFrom } from "../../../sound/takes";
import { writeWav } from "../../../sound/wav";
import { soundOf } from "../../sound-of";
import { LIBRARY_CUES, OWN_PIECES, TIPTOE_ENDS } from "./library-cues";

/** Under talk the library steps back so far, in dB. */
const GIVES_WAY = 6;
/** Where words are understood (Hz), and how far under them music stays. */
const WORDS = { from: 300, to: 3000 } as const,
  UNDER_WORDS = -12,
  /** So much is taken off beyond what is missing. */
  SPARE_DB = 0.7,
  /** A word said very low gets no more than this: a deeper hole is heard. */
  MOST_OFF_DB = 9;
/** The knocks, and the breath before them. */
const KNOCKS = { from: 54.37, to: 56.6 } as const;
const ON_BEAT_S = 0.012;

const folder = process.argv[2];
if (!folder) throw new Error("Say the folder to write the sound to");
mkdirSync(folder, { recursive: true });
const { script, takes } = await soundOf("ep2"),
  speak = speakerFrom(takes),
  own = script.music
    .filter(({ piece }) => piece in OWN_PIECES)
    .map((it) => (it.piece === "on-tiptoe" ? { ...it, to: TIPTOE_ENDS } : it)),
  { stems } = mixScene({ ...script, music: own }, speak);

// Our own pieces have stepped back already; the library does now.
const music = playLibrary(LIBRARY_CUES, script.seconds),
  talks = script.lines.map((line) => {
    const { sound, at } = speak(line);
    return { from: at, to: at + sound.length / RATE, faint: line.faint };
  });
for (const ear of music) stepBack(ear, dipsUnder(talks, GIVES_WAY));
for (const { piece, from, to } of own) {
  const gain = fromDb(OWN_PIECES[piece]);
  music.forEach((ear, side) => {
    for (let i = samples(from); i < Math.min(samples(to), ear.length); i++)
      ear[i] += stems.music[side][i] * gain;
  });
}

const phrasesOf = (line: (typeof script.lines)[number]) =>
    takeOf(line).phrases.map(([a, b]) => ({
      from: line.at + a,
      to: line.at + b,
    })),
  inWords = (it: Stereo): Stereo => [
    between(it[0], WORDS.from, WORDS.to),
    between(it[1], WORDS.from, WORDS.to),
  ],
  said = inWords(stems.voice);
/** How far the music is from each phrase, in dB beside the voice. */
function besidePhrases() {
  const played = inWords(music);
  return script.lines.flatMap((line) =>
    phrasesOf(line).map((span) => {
      const loud = (it: Stereo) => together(windows(it, span.from, span.to));
      return { id: line.id, span, db: loud(played) - loud(said) };
    }),
  );
}
const tooNear: Dip[] = besidePhrases()
    .filter(({ db }) => db > UNDER_WORDS)
    .map(({ span, db }) => ({ ...span, db: db - UNDER_WORDS + SPARE_DB })),
  veryLow = new Set(
    tooNear.filter(({ db }) => db > MOST_OFF_DB).map(({ from }) => from),
  );
for (const ear of music)
  stepBack(
    ear,
    tooNear.map((it) => ({ ...it, db: Math.min(it.db, MOST_OFF_DB) })),
  );

const whole = music.map((ear, side) =>
  ear.map(
    (v, i) =>
      v + stems.voice[side][i] + stems.sounds[side][i] + stems.beds[side][i],
  ),
) as unknown as Stereo;
writeWav(join(folder, "stem-music.wav"), music);
writeWav(join(folder, "raw.wav"), whole);
const out = join(folder, "sound.wav");
finish(join(folder, "raw.wav"), out);

const wrong: string[] = [];
console.log("music beside each phrase, 300 to 3000 Hz (dB):");
for (const { id, span, db } of besidePhrases()) {
  if (db < -60) continue;
  const low = veryLow.has(span.from);
  console.log(
    `  ${span.from.toFixed(1)} ${id.padEnd(18)} ${db.toFixed(1)}${low ? "  (said very low)" : ""}`,
  );
  if (db > UNDER_WORDS && !low)
    wrong.push(`"${id}" at ${span.from.toFixed(1)}: music ${db.toFixed(1)}`);
}
console.log("each cue (dB RMS): whole, and where nobody speaks");
const speaking = (t: number) =>
    talks.some(({ from, to }) => t > from - 0.4 && t < to + 0.9),
  rms = (all: { db: number }[]) =>
    all.length ? together(all).toFixed(1) : "–";
for (const { from, to, name } of [
  ...LIBRARY_CUES.map((it) => ({ ...it, name: it.theme as string })),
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
