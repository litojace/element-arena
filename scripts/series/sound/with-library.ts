/**
 * A film's sound with the library's music: our own pieces that stay, the
 * library's cues under the words, and what such a mix must keep. Which cues, is
 * each episode's own (episodes/<name>/sound/library-cues.ts).
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { MusicCue, SceneScript, Stretch } from "../engine/scene";
import { takeOf } from "../engine/speech";
import { fromDb, RATE, samples } from "./dsp";
import { finish } from "./finish";
import { dipsUnder, stepBack } from "./give-way";
import { together, windows } from "./heard";
import { endsIn, offBeat, playLibrary, type LibraryCue } from "./library";
import { loudnessOf, TARGET } from "./loudness";
import { mixScene, type Speaker, type Stereo } from "./mix";
import {
  keepUnderPhrases,
  LIBRARY_GIVES_WAY,
  sayBeside,
  type BesidePhrase,
} from "./under-phrases";
import { writeWav } from "./wav";

/** An effect that says again what the music says: how much lower it is (dB),
 *  if it starts between these seconds. */
export interface Thinner extends Stretch {
  kind: string;
  db: number;
}
export interface ScoredFilm {
  script: SceneScript;
  speak: Speaker;
  cues: readonly LibraryCue[];
  /** Our own pieces that still play, and how much louder (dB). */
  ownPieces: Readonly<Record<string, number>>;
  thinner?: readonly Thinner[];
  /** Cues that needn't start and stop on a beat. */
  free?: readonly LibraryCue[];
  /** Where no music may be: round the knocks. */
  silent: readonly Stretch[];
}
/** Nothing of the music is left there, in dB. */
const SILENT_DB = -90;
const ON_BEAT_S = 0.012;
/** From here on the chase only rings out: its end has no beat to keep. */
const CHASE_RINGS_FROM = 28.5;

const thinned = (script: SceneScript, thinner: readonly Thinner[]) =>
  script.sounds.flatMap((it) => {
    const thin = thinner.find(
      ({ kind, from, to }) => it.kind === kind && it.at >= from && it.at < to,
    );
    if (!thin) return [it];
    const loud = (it.loud ?? 1) * fromDb(thin.db);
    return loud > 0 ? [{ ...it, loud }] : [];
  });

interface Mixed {
  music: Stereo;
  own: readonly MusicCue[];
  talks: readonly Stretch[];
  beside: readonly BesidePhrase[];
}
/** Writes sound.wav and its stems into `folder`. */
function mixInto(folder: string, film: ScoredFilm): Mixed {
  const { script, speak, cues, free = [], ownPieces, thinner = [] } = film,
    own = script.music.filter(({ piece }) => piece in ownPieces),
    sounds = thinned(script, thinner),
    { stems } = mixScene({ ...script, sounds, music: own }, speak);

  // Our own pieces have stepped back already; the library does now.
  const music = playLibrary([...cues, ...free], script.seconds),
    talks = script.lines.map((line) => {
      const { sound, at } = speak(line);
      return { from: at, to: at + sound.length / RATE, faint: line.faint };
    });
  for (const ear of music) stepBack(ear, dipsUnder(talks, LIBRARY_GIVES_WAY));
  for (const { piece, from, to } of own) {
    const gain = fromDb(ownPieces[piece]);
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
  mkdirSync(folder, { recursive: true });
  for (const [name, stem] of Object.entries({ ...stems, music }))
    writeWav(join(folder, `stem-${name}.wav`), stem);
  writeWav(join(folder, "raw.wav"), whole);
  finish(join(folder, "raw.wav"), join(folder, "sound.wav"));
  return { music, own, talks, beside };
}

/** Each cue's loudness: whole, and where nobody speaks. */
function sayCues(cues: readonly LibraryCue[], { music, own, talks }: Mixed) {
  const speaking = (t: number) =>
      talks.some(({ from, to }) => t > from - 0.4 && t < to + 0.9),
    rms = (all: { db: number }[]) =>
      all.length ? together(all).toFixed(1) : "–";
  return [
    ...cues.map((it) => ({ ...it, name: it.theme as string })),
    ...own.map((it) => ({ ...it, name: it.piece as string })),
  ]
    .sort((a, b) => a.from - b.from)
    .map(({ from, to, name }) => {
      const all = windows(music, from, to);
      return `  ${from.toFixed(2)}–${to.toFixed(2)} ${name.padEnd(10)} ${rms(all)}  ${rms(all.filter(({ t }) => !speaking(t)))}`;
    })
    .join("\n");
}
/** What is off the beat in a cue, in words. */
function offTheBeat(cue: LibraryCue) {
  const ends = endsIn(cue),
    where = `${cue.theme} at ${cue.from}`,
    wrong: string[] = [];
  if (offBeat(cue, cue.starts) > ON_BEAT_S)
    wrong.push(`${where}: starts off the beat`);
  const ringsOut = cue.theme === "chase" && ends >= CHASE_RINGS_FROM;
  if (!cue.sinks && !ringsOut && offBeat(cue, ends) > ON_BEAT_S)
    wrong.push(`${where}: stops off the beat`);
  return wrong;
}

/** Mixes the film into `folder`, prints how the music lies in it, and gives
 *  what is wrong. */
export function scoreFilm(folder: string, film: ScoredFilm): string[] {
  const { cues, free = [], silent } = film,
    mixed = mixInto(folder, film),
    lufs = loudnessOf(join(folder, "sound.wav"));
  console.log("music beside each phrase, where it is nearest (dB):");
  console.log(sayBeside(mixed.beside));
  console.log("each cue (dB RMS): whole, and where nobody speaks");
  console.log(sayCues([...cues, ...free], mixed));
  console.log(`the film: ${lufs} LUFS`);

  const wrong = mixed.beside
    .filter(({ tooNear }) => tooNear)
    .map(
      ({ id, from, db }) =>
        `"${id}" at ${from.toFixed(1)}: music ${db.toFixed(1)}`,
    );
  wrong.push(...cues.flatMap(offTheBeat));
  for (const { from, to } of silent) {
    const db = together(windows(mixed.music, from, to));
    if (db > SILENT_DB) wrong.push(`music at ${from.toFixed(1)}: ${db} dB`);
  }
  if (Math.abs(lufs - TARGET.lufs) > TARGET.within)
    wrong.push(`${lufs} LUFS, to be ${TARGET.lufs} ±${TARGET.within}`);
  console.log(
    wrong.length ? `WRONG:\n${wrong.join("\n")}` : "all as it is to be",
  );
  return wrong;
}
