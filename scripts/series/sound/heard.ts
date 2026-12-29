/** How loud a stretch of sound is on a phone, whose speaker has no lows. */
import { filter, RATE, samples, toDb } from "./dsp";
import type { Stereo } from "./mix";

/** Under this a phone's speaker gives next to nothing. */
export const PHONE_HZ = 200;
/** One ear through that speaker: 24 dB an octave under it are gone. */
export function onPhone(ear: Float32Array) {
  const steep = [
    filter("high", PHONE_HZ, 0.54),
    filter("high", PHONE_HZ, 1.31),
  ];
  return ear.map((v) => steep.reduce((x, f) => f.run(x), v));
}
/** Where speech lives, in Hz. */
export const SPEECH = { from: 1000, to: 4000 } as const;
/** One ear between two pitches, in Hz. */
export function between(ear: Float32Array, from: number, to: number) {
  const steep = [
    filter("high", from, 0.54),
    filter("high", from, 1.31),
    filter("low", to, 0.54),
    filter("low", to, 1.31),
  ];
  return ear.map((v) => steep.reduce((x, f) => f.run(x), v));
}
/** Loudness in dB over some stretches of a track, each window for itself. */
const WINDOW_S = 0.1;
export function windows([left, right]: Stereo, from: number, to: number) {
  const size = samples(WINDOW_S),
    all: { t: number; db: number }[] = [];
  for (
    let i = samples(from);
    i + size <= Math.min(samples(to), left.length);
    i += size
  ) {
    let sum = 0;
    for (let n = i; n < i + size; n++) sum += left[n] ** 2 + right[n] ** 2;
    all.push({ t: i / RATE, db: toDb(Math.sqrt(sum / size)) });
  }
  return all;
}
/** The loudness of many windows as one: the mean of their power. */
export const together = (all: readonly { db: number }[]) =>
  all.length
    ? 10 *
      Math.log10(all.reduce((s, w) => s + 10 ** (w.db / 10), 0) / all.length)
    : NaN;
