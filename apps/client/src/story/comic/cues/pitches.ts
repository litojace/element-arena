/**
 * The plot's sounds in tune with the story's music (docs/story-audio/
 * direction.md): the recordings the owner chose by ear, moved up or down a
 * little so that they belong to the Keepers' C major, in the comics only.
 * Every pitch a panel asks for is on top of this, so what somebody hums
 * keeps its shape.
 */
import type { ComicCue } from "./index";
import type { CueTuning } from "./cue";

/** Semitones each is moved by. */
const MOVED: Readonly<Partial<Record<ComicCue, number>>> = {
  // From 27 cents over A flat to 35 under G: a little flat, as chapter 1
  // says it is. The finale plays it true (HUM_TRUE).
  hum: -1.62,
  // To the Hum's place, an octave up.
  mm: -3.53,
  // To 50 cents under DO: it rubs, on purpose.
  sour: 3.39,
};

/** What a panel adds to the Hum for it to be a true G at last. */
export const HUM_TRUE = 0.35;

/** A panel's tuning of a cue, moved into the tune's key. */
export function inKey(cue: ComicCue, tuning: CueTuning = {}): CueTuning {
  const moved = MOVED[cue];
  return moved === undefined
    ? tuning
    : { ...tuning, semitones: (tuning.semitones ?? 0) + moved };
}
