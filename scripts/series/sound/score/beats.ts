/**
 * The beat, taken from the picture: it is set by what one sees happen, and the
 * tempo between two of those moments is whatever makes them fall on a beat.
 */

/** A stretch between two hits of the picture, in so many beats. */
export interface Bars {
  from: number;
  to: number;
  beats: number;
}
/** As many whole beats as come nearest to that tempo (beats a minute). */
export const barsAt = (
  from: number,
  to: number,
  tempo: number,
  least = 1,
): Bars => ({
  from,
  to,
  beats: Math.max(least, Math.round(((to - from) * tempo) / 60)),
});
export const beatOf = ({ from, to, beats }: Bars) => (to - from) / beats;
export const tempoOf = (bars: Bars) => 60 / beatOf(bars);
/** When a beat of them falls, counted from 0. */
export const timeOf = (bars: Bars, beat: number) =>
  bars.from + beat * beatOf(bars);
/** Every one of them, `every` beats apart, from the `first` on. */
export function beatsIn({ beats }: Bars, every = 1, first = 0) {
  const all: number[] = [];
  for (let beat = first; beat < beats - 1e-6; beat += every) all.push(beat);
  return all;
}
