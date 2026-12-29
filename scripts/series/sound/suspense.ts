/**
 * What is played where nothing is a joke any more: one low bowed note, a
 * second a half step over it, and late a third that fits neither. It grows so
 * slowly that nobody hears it come, holds its breath where it is told to, and
 * swells to its end. No drum, no jump. Ours, like the tune (music.ts).
 */
import type { Stretch } from "../engine/scene";
import { fromDb, sound } from "./dsp";
import { clamp, ease, mix } from "../engine/time";

/** Who plays: in Hz, how loud, and between which parts of the whole (0 to 1)
 *  it comes in. The first is there from the start. */
const BOWED = [
  { hz: 110, loud: 1, comes: [-1, 0] },
  { hz: 116.54, loud: 0.8, comes: [0.12, 0.6] },
  { hz: 311.13, loud: 0.3, comes: [0.45, 0.9] },
  { hz: 466.16, loud: 0.16, comes: [0.7, 1] },
] as const;
/** Two of each play, so far out of tune, in Hz: they beat once in two
 *  seconds. */
const APART = 0.25;
/** Overtones: enough for a phone, which gives nothing under some 200 Hz. */
const OVERTONES = 7;
/** How loud it is: as it comes in, before it holds its breath, while it does,
 *  and at the end. In dB. */
const LOUD = { first: -20, before: -5, held: -36, last: 0 } as const;
/** So fast it lets go, and so slowly it comes in at all. */
const LETS_GO_S = 0.45;
const COMES_IN_S = 1.2;
/** The whole at its loudest. */
const PEAK = 0.5;

/** How loud at `t`, in dB. */
export function suspenseDb(t: number, seconds: number, holds?: Stretch) {
  const { from, to } = holds ?? { from: seconds, to: seconds };
  if (t < from) return mix(LOUD.first, LOUD.before, clamp(t / from));
  if (t < to)
    return mix(LOUD.before, LOUD.held, ease(t, from, from + LETS_GO_S));
  return mix(LOUD.held, LOUD.last, clamp((t - to) / (seconds - to)) ** 0.55);
}
/** How far the highest voice climbs: a half step. */
const CLIMBS = 2 ** (1 / 12) - 1;
/** How many turns it has gained by `t`, over staying at `hz`: it climbs evenly
 *  for all of that stretch. */
export function turnsGained(hz: number, t: number, climbs?: Stretch) {
  if (!climbs || t <= climbs.from) return 0;
  const lasts = climbs.to - climbs.from,
    x = t - climbs.from,
    climbing = Math.min(x, lasts);
  return hz * CLIMBS * (climbing ** 2 / (2 * lasts) + x - climbing);
}
/** One low note of two bows. `bright`, 0 to 1: how near; `gained`: the turns
 *  it is ahead, where it has climbed. */
export const bowed = (hz: number, t: number, bright: number, gained = 0) => {
  let sum = 0;
  for (let n = 1; n <= OVERTONES; n++) {
    const turn = 2 * Math.PI * n;
    sum +=
      (Math.sin(turn * ((hz + APART) * t + gained)) +
        Math.sin(turn * ((hz - APART) * t + gained))) /
      (2 * n ** mix(1.7, 0.9, bright));
  }
  return sum;
};
export const playSuspense = (
  seconds: number,
  holds?: Stretch,
  climbs?: Stretch,
) =>
  sound(seconds, (t) => {
    const k = t / seconds;
    const all = BOWED.reduce((sum, { hz, loud, comes: [from, to] }, i) => {
      if (k <= from) return sum;
      const gained = i === BOWED.length - 1 ? turnsGained(hz, t, climbs) : 0;
      return sum + loud * ease(k, from, to) * bowed(hz, t, k ** 2, gained);
    }, 0);
    return (
      all *
      PEAK *
      fromDb(suspenseDb(t, seconds, holds)) *
      ease(t, 0, COMES_IN_S)
    );
  });
