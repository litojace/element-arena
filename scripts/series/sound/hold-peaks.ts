/** Holds a voice's sharpest peaks under a ceiling, seeing them come: the rest
 *  of the sound, and what plays behind it, stays as it is. */
import { fromDb, samples, toDb } from "./dsp";

/** It is down this long before a peak, and back up in about that long: only
 *  the pulses of a voice that stand out are held, not the word they are in. */
const SEES_S = 0.0015;
const COMES_BACK_S = 0.012;

/** The most of `need` over the `wide` samples from each one on. */
function mostAhead(need: Float32Array, wide: number) {
  const most = new Float32Array(need.length),
    /** Where the ones still in reach are, the largest first. */
    reach: number[] = [];
  let first = 0;
  // Goes backwards, so what lies ahead of `i` has been seen already.
  for (let i = need.length - 1; i >= 0; i--) {
    while (reach.length > first && need[reach.at(-1)!] <= need[i]) reach.pop();
    reach.push(i);
    while (reach[first] > i + wide) first++;
    most[i] = need[reach[first]];
  }
  return most;
}
/** `ears` with no peak over `ceiling` (dBFS): both turned down alike. How much,
 *  in dB, is told for each sample. */
export function holdPeaks(ears: readonly Float32Array[], ceiling: number) {
  const top = fromDb(ceiling),
    sees = samples(SEES_S),
    back = Math.exp(-1 / samples(COMES_BACK_S));
  const need = ears[0].map((_, i) => {
    const peak = Math.max(...ears.map((ear) => Math.abs(ear[i])));
    return peak > top ? toDb(peak / top) : 0;
  });
  // Down at once for all that comes, slowly back, then rounded off over the
  // time it sees ahead: it arrives in full just as the peak does.
  const ahead = mostAhead(need, sees),
    down = new Float32Array(need.length);
  for (let i = 0, held = 0; i < down.length; i++)
    down[i] = held = Math.max(ahead[i], held * back);
  const lower = new Float32Array(need.length);
  for (let i = 0, sum = 0; i < down.length; i++) {
    sum += down[i] - (i > sees ? down[i - sees - 1] : 0);
    lower[i] = Math.max(need[i], sum / (sees + 1));
  }
  for (const ear of ears)
    for (let i = 0; i < ear.length; i++) ear[i] *= fromDb(-lower[i]);
  return lower;
}
