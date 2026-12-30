/**
 * The series' tune: four notes in the rhythm the box knocks in, one, then
 * two close together, then one. Plucked wood and a small bell, made here; the
 * pieces made of it: music.ts and music-kitchen.ts.
 */
import type { Stretch } from "../engine/scene";
import { envelope, laidOver, samples, semitones, silence, sound } from "./dsp";

/** Where the four notes fall, in seconds from the first. */
export const KNOCK_RHYTHM = [0, 0.5, 0.74, 1.24] as const;
/** The four notes, in semitones about A: and the last one asks. */
export const NOTES = [7, 10, 9, 3] as const;
const A3 = 220;

/** A plucked string over a wooden box. */
const pluck = (hz: number, seconds: number, dull: number) =>
  sound(seconds, (t) => {
    let v = 0;
    for (let n = 1; n <= 8; n++)
      v +=
        (Math.sin(2 * Math.PI * hz * n * t * (1 + 0.0004 * n * n)) *
          Math.exp(-t * (2.6 + n * dull))) /
        n ** 1.35;
    return v * Math.min(1, t / 0.002) * envelope(t, seconds, 0.001, 0.1);
  });
/** A small bell, an octave over. */
const bell = (hz: number, seconds: number) =>
  sound(
    seconds,
    (t) =>
      (Math.sin(2 * Math.PI * hz * t) * Math.exp(-t * 3.2) +
        Math.sin(2 * Math.PI * hz * 2.76 * t) * Math.exp(-t * 9) * 0.35) *
      envelope(t, seconds, 0.004, 0.2),
  );

/** How a phrase is played: 1 is the knock's own pace. */
export interface Playing {
  /** Longer than 1 is slower. */
  pace: number;
  loud: number;
  /** How long a string may ring, in seconds. */
  rings: number;
  string: number;
  bell: number;
}
export const PLAIN: Playing = {
  pace: 1,
  loud: 1,
  rings: Infinity,
  string: 1,
  bell: 1,
};
/** Four notes from `after` on, in the knock's rhythm, over the first and
 *  last of them a low string. */
export function phrase(
  out: Float32Array,
  after: number,
  notes: readonly number[],
  how: Playing,
) {
  const seconds = out.length / samples(1);
  KNOCK_RHYTHM.forEach((at, i) => {
    const from = after + at * how.pace;
    const left = Math.min(how.rings, seconds - from);
    if (left > 0) note(out, from, notes[i], left, how, i === 0 || i === 3);
  });
}
/** One of them, `rings` seconds long; `low`: with the low string under it. */
export function note(
  out: Float32Array,
  from: number,
  semis: number,
  rings: number,
  { loud, string, bell: rung }: Playing,
  low: boolean,
) {
  const hz = A3 * semitones(semis);
  if (string) laidOver(out, pluck(hz, rings, 2.4), from, 0.3 * loud * string);
  if (rung) laidOver(out, bell(hz * 4, rings), from, 0.045 * loud * rung);
  if (string && low)
    laidOver(out, pluck(hz / 4, rings, 3.4), from, 0.34 * loud * string);
}
/** Nothing is left of it at its end. */
export function faded(out: Float32Array) {
  const fade = samples(0.32);
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  return out;
}
/** How long a last note rings before it is gone. */
export const RINGS_OUT = 1.45;
/** A piece as it is played, and when its last note starts. */
export interface Played {
  /** For both ears; or only the left one, where there is an `other`. */
  sound: Float32Array;
  /** What the right ear hears of a piece whose players sit apart. */
  other?: Float32Array;
  lastNote: number;
}
/** How long a piece has, and whether it is to be cut off in the middle. */
export interface Time {
  seconds: number;
  stops: boolean;
  /** Where it holds its breath, in its own seconds. */
  holds?: Stretch;
  /** And where its highest voice climbs, in the same. */
  climbs?: Stretch;
  /** And the moments it is scored to, in the same. */
  marks?: Readonly<Record<string, number>>;
  /** And where somebody speaks over it, in the same. */
  words?: readonly Stretch[];
}
/** The last of the four notes, in seconds from the first. */
export const lastAt = (pace: number) => KNOCK_RHYTHM[3] * pace;

/** So long after its start a phrase played once begins. */
const ONCE_AFTER = 0.02;
/** The pace at which the last of four notes, played once, falls at `second`. */
export const paceToEndAt = (second: number) =>
  (second - ONCE_AFTER) / lastAt(PLAIN.pace);
/** Four notes, once. */
export function once(
  { seconds }: Time,
  notes: readonly number[],
  how: Partial<Playing>,
): Played {
  const out = silence(seconds),
    after = ONCE_AFTER;
  phrase(out, after, notes, { ...PLAIN, ...how });
  return {
    sound: faded(out),
    lastNote: after + lastAt(how.pace ?? PLAIN.pace),
  };
}
/** Phrases one after the other, `bar` seconds each, round and round, then the
 *  one that closes, as late as it still has time to ring out. */
export function song(
  { seconds, stops }: Time,
  bar: number,
  phrases: readonly (readonly number[])[],
  closes: readonly number[],
  how: Partial<Playing>,
): Played {
  const out = silence(seconds),
    after = 0.05,
    playing = { ...PLAIN, rings: 2.6, ...how },
    ends = after + lastAt(playing.pace);
  const count = stops
    ? Math.ceil((seconds - 0.4) / bar)
    : Math.floor((seconds - ends - RINGS_OUT) / bar + 1e-6) + 1;
  for (let n = 0; n < count; n++) {
    const last = !stops && n === count - 1;
    phrase(
      out,
      after + n * bar,
      last ? closes : phrases[n % phrases.length],
      last ? { ...playing, rings: PLAIN.rings } : playing,
    );
  }
  return { sound: faded(out), lastNote: ends + (count - 1) * bar };
}
