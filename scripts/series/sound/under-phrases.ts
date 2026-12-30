/** Music under words: how far below each spoken phrase it is, and lower where
 *  it is too near. The same for every episode with the library's music. */
import type { Stretch } from "../engine/scene";
import { stepBack, type Dip } from "./give-way";
import { between, together, windows } from "./heard";
import type { Stereo } from "./mix";

/** How far the library steps back while somebody talks, in dB. */
export const LIBRARY_GIVES_WAY = 6;
/** Where words are understood (Hz), and how far under them music stays. */
const WORDS = { from: 300, to: 3000 } as const,
  UNDER_WORDS = -12,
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

const inWords = (it: Stereo): Stereo => [
  between(it[0], WORDS.from, WORDS.to),
  between(it[1], WORDS.from, WORDS.to),
];

/** Lowers `music` where a phrase needs it, and says where it is then. */
export function keepUnderPhrases(
  music: Stereo,
  voice: Stereo,
  phrases: readonly Phrase[],
): BesidePhrase[] {
  const said = inWords(voice),
    beside = () => {
      const played = inWords(music);
      return phrases.map((it) => {
        const loud = (track: Stereo) =>
          together(windows(track, it.from, it.to));
        return { ...it, db: loud(played) - loud(said) };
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
