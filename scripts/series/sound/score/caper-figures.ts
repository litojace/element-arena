/** What the cartoon orchestra is made of, in the kitchen as in the race: its
 *  seats, the bass that walks, what is tapped and brushed, and the tune. */
import { NOTES } from "../tune";
import { beatOf, beatsIn, timeOf, type Bars } from "./beats";
import type { Orchestra, Seats } from "./orchestra";

export const SEATS: Seats = {
  lowPluck: { pan: 0.25, db: 2 },
  highPluck: { pan: -0.4, db: -4 },
  reed: { pan: 0.35, db: -5 },
  shortBow: { pan: -0.45, db: -8 },
  longBow: { pan: -0.35, db: -8 },
  tremble: { pan: -0.35, db: -8 },
  tuba: { pan: 0.4, db: -4 },
  horns: { pan: -0.2, db: -5 },
  kettledrum: { pan: 0.1, db: -5 },
  block: { pan: -0.55, db: -15 },
  brush: { pan: 0.5, db: -17 },
};
/** The bass, a note a beat, in semitones about A3 as everything here: it steps
 *  down from home by half steps, and its last two lead back. */
const WALKS_DOWN = [-12, -5, -12, -5, -14, -7, -15, -7, -16, -9, -17, -13];
const LEADS_HOME = [-17, -13] as const;
export const walkOf = (beats: number) =>
  Array.from({ length: beats }, (_, beat) =>
    beat >= beats - 2
      ? LEADS_HOME[beat - beats + 2]
      : WALKS_DOWN[beat % WALKS_DOWN.length],
  );
export function bassWalks(
  o: Orchestra,
  bars: Bars,
  bass: readonly number[],
  loud = 1,
) {
  for (const beat of beatsIn(bars))
    o.play("lowPluck", {
      ...{ at: timeOf(bars, beat), high: bass[beat % bass.length] },
      ...{ for: beatOf(bars) * 0.95, loud: loud * (beat % 2 ? 0.8 : 1) },
    });
}
/** The "cha" after each "oom". */
export function chordsBetween(
  o: Orchestra,
  bars: Bars,
  chords: readonly (readonly number[])[],
) {
  for (const beat of beatsIn(bars))
    o.together(
      "highPluck",
      timeOf(bars, beat + 0.5),
      chords[beat % chords.length],
      0.16,
      0.8,
    );
}
export const taps = (o: Orchestra, bars: Bars, loud = 1) =>
  o.play(
    "block",
    beatsIn(bars, 1, 0.5).map((beat, i) => ({
      ...{ at: timeOf(bars, beat), high: i % 2 ? 24 : 19, for: 0.1, loud },
    })),
  );
export const brushes = (o: Orchestra, bars: Bars) =>
  o.play(
    "brush",
    beatsIn(bars, 0.5).map((beat) => ({
      ...{ at: timeOf(bars, beat), high: 0, for: beatOf(bars) * 0.42 },
      loud: beat % 1 ? 1 : 0.45,
    })),
  );
/** A melody in beats: when, how high, how long. */
type Sung = readonly (readonly [beat: number, high: number, lasts: number])[];
export const sung = (bars: Bars, melody: Sung, loud = 1) =>
  melody
    .filter(([beat]) => beat < bars.beats)
    .map(([beat, high, lasts]) => ({
      ...{ at: timeOf(bars, beat), high, loud },
      for: lasts * beatOf(bars),
    }));
/** Reed below, plucked strings an octave over it. */
export function tuneOf(o: Orchestra, bars: Bars, melody: Sung) {
  o.play("reed", sung(bars, melody));
  o.play(
    "highPluck",
    sung(bars, melody).map((it) => ({ ...it, high: it.high + 12, for: 0.3 })),
  );
}
/** The whole orchestra on one short chord. */
export function hits(
  o: Orchestra,
  at: number,
  low: number,
  chord: readonly number[],
  loud = 1,
) {
  o.play("kettledrum", { at, high: low, for: 0.7, loud });
  o.play("tuba", { at, high: low, for: 0.13, loud });
  o.play("lowPluck", { at, high: low, for: 0.4, loud });
  o.together("horns", at, chord, 0.12, 0.55 * loud);
  o.together(
    "highPluck",
    at,
    chord.map((it) => it + 12),
    0.25,
    loud,
  );
}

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
