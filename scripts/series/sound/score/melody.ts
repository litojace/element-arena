/** The series' tune as a score sings it: in beats, asked and answered. */
import { KNOCK_RHYTHM, NOTES } from "../tune";
import { beatOf, timeOf, type Bars } from "./beats";
import type { Note } from "./notes";

/** A melody in beats: when, how high, how long. */
export type Sung = readonly (readonly [
  beat: number,
  high: number,
  lasts: number,
])[];
export const sung = (bars: Bars, melody: Sung, loud = 1) =>
  melody
    .filter(([beat]) => beat < bars.beats)
    .map(([beat, high, lasts]) => ({
      ...{ at: timeOf(bars, beat), high, loud },
      for: lasts * beatOf(bars),
    }));
/** The knocks' rhythm in beats: one, then two close together, then one. */
const [FIRST, SECOND, THIRD, FOURTH] = [0, 1, 1.5, 2.5] as const;
/** The series' four notes, and two that lead on. */
export const ASKS: Sung = [
  [FIRST, NOTES[0], 0.55],
  [SECOND, NOTES[1], 0.3],
  [THIRD, NOTES[2], 0.7],
  [FOURTH, NOTES[3], 0.4],
  [3, 5, 0.3],
  [3.5, 6, 0.3],
];
/** The same a fourth higher, and it falls where the first one stood still. */
export const ANSWERS: Sung = [
  [FIRST, 12, 0.55],
  [SECOND, 15, 0.3],
  [THIRD, 14, 0.7],
  [FOURTH, 8, 0.4],
  [3, 7, 0.3],
  [3.5, 8, 0.3],
];

/** Its four notes from one moment to another, the last one on the second. */
export const fourNotes = (
  from: number,
  to: number,
  notes: readonly number[] = NOTES,
): Note[] =>
  KNOCK_RHYTHM.map((at, i) => {
    const pace = (to - from) / KNOCK_RHYTHM[3];
    return {
      ...{ at: from + at * pace, high: notes[i] },
      for: 0.85 * pace * ((KNOCK_RHYTHM[i + 1] ?? at + 0.24) - at),
    };
  });
