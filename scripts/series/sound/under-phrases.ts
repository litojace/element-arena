/** Music under words: how far below each spoken phrase it is, and lower where
 *  it is too near. The same for every episode with the library's music. */
import type { Stretch } from "../engine/scene";
import { stepBack, type Dip } from "./give-way";
import { between, onPhone, SPEECH, together, windows } from "./heard";
import type { Stereo } from "./mix";

/** How far the library steps back while somebody talks, in dB. */
export const LIBRARY_GIVES_WAY = 6;
/** Where a word's tone lies, and where its consonants do on a phone (as
 *  check-voices.mts hears them): how far under it music stays in each, in dB.
 *  A tune as high as somebody talks can keep the first and drown the second. */
const HEARD_IN = [
  { track: (ear: Float32Array) => between(ear, 300, 3000), under: -12 },
  {
    track: (ear: Float32Array) => between(onPhone(ear), SPEECH.from, SPEECH.to),
    under: -12,
  },
] as const;
const /** The first one's distance, which the reports give. */
  UNDER_WORDS = HEARD_IN[0].under,
  /** So much is taken off beyond what is missing. */
  SPARE_DB = 0.7,
  /** A word said very low gets no more than this: a deeper hole is heard. */
  MOST_OFF_DB = 9;

export interface Phrase extends Stretch {
  id: string;
}
export interface BesidePhrase extends Phrase {
  /** The music beside the voice, in dB. */
  db: number;
  /** Said so low that the music may stay nearer. */
  veryLow: boolean;
  tooNear: boolean;
}

/** Lowers `music` where a phrase needs it, and says where it is then. */
export function keepUnderPhrases(
  music: Stereo,
  voice: Stereo,
  phrases: readonly Phrase[],
): BesidePhrase[] {
  const bothEars = (it: Stereo, of: (ear: Float32Array) => Float32Array) =>
    [of(it[0]), of(it[1])] as Stereo;
  const heard = HEARD_IN.map(({ track, under }) => ({
    ...{ track, under, said: bothEars(voice, track) },
  }));
  /** By how much the music is nearer than it may be, where that is most; as
   *  a distance to the voice. */
  const beside = () => {
    const bands = heard.map((it) => ({
      ...it,
      played: bothEars(music, it.track),
    }));
    return phrases.map((it) => {
      const loud = (track: Stereo) => together(windows(track, it.from, it.to));
      const over = bands.map(
        ({ played, said, under }) => loud(played) - loud(said) - under,
      );
      return { ...it, db: Math.max(...over) + UNDER_WORDS };
    });
  };
  const lower: Dip[] = beside()
      .filter(({ db }) => db > UNDER_WORDS)
      .map(({ from, to, db }) => ({
        ...{ from, to },
        db: db - UNDER_WORDS + SPARE_DB,
      })),
    veryLow = new Set(
      lower.filter(({ db }) => db > MOST_OFF_DB).map(({ from }) => from),
    ),
    dips = lower.map((it) => ({ ...it, db: Math.min(it.db, MOST_OFF_DB) }));
  for (const ear of music) stepBack(ear, dips);
  return beside().map((it) => ({
    ...it,
    veryLow: veryLow.has(it.from),
    tooNear: it.db > UNDER_WORDS && !veryLow.has(it.from),
  }));
}
/** As lines to print; phrases without music are left out. */
export const sayBeside = (all: readonly BesidePhrase[]) =>
  all
    .filter(({ db }) => db > -60)
    .map(
      ({ from, id, db, veryLow }) =>
        `  ${from.toFixed(1)} ${id.padEnd(18)} ${db.toFixed(1)}${veryLow ? "  (said very low)" : ""}`,
    )
    .join("\n");
