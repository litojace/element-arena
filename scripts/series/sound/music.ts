/**
 * The series' tune: four notes in the rhythm the box knocks in, one, then
 * two close together, then one. Plucked wood and a small bell, made here.
 */
import { envelope, samples, semitones, silence, sound } from "./dsp";

/** Where the four notes fall, in seconds from the first. */
export const KNOCK_RHYTHM = [0, 0.5, 0.74, 1.24] as const;
/** The four notes, in semitones about A: and the last one asks. */
const NOTES = [7, 10, 9, 3] as const;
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
interface Playing {
  /** Longer than 1 is slower. */
  pace: number;
  loud: number;
  /** How long a string may ring, in seconds. */
  rings: number;
  string: number;
  bell: number;
}
const PLAIN: Playing = {
  pace: 1,
  loud: 1,
  rings: Infinity,
  string: 1,
  bell: 1,
};
/** Four notes from `after` on, in the knock's rhythm, over the first and
 *  last of them a low string. */
function phrase(
  out: Float32Array,
  after: number,
  notes: readonly number[],
  how: Playing,
) {
  const seconds = out.length / samples(1);
  const add = (from: number, piece: Float32Array, k: number) =>
    piece.forEach((v, i) => {
      const to = samples(from) + i;
      if (to < out.length) out[to] += v * k;
    });
  KNOCK_RHYTHM.forEach((at, i) => {
    const hz = A3 * semitones(notes[i]);
    const from = after + at * how.pace;
    const left = Math.min(how.rings, seconds - from);
    if (left <= 0) return;
    const { loud } = how;
    if (how.string) add(from, pluck(hz, left, 2.4), 0.3 * loud * how.string);
    if (how.bell) add(from, bell(hz * 4, left), 0.045 * loud * how.bell);
    if (how.string && (i === 0 || i === 3))
      add(from, pluck(hz / 4, left, 3.4), 0.34 * loud * how.string);
  });
}
/** Nothing is left of it at its end. */
function faded(out: Float32Array) {
  const fade = samples(0.32);
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  return out;
}
/** The tune once through, `after` seconds in, over before `seconds`. */
function tune(seconds: number, after: number, loud: number) {
  const out = silence(seconds);
  phrase(out, after, NOTES, { ...PLAIN, loud });
  return faded(out);
}
/** Phrases one after the other, `bar` seconds each, round and round. */
function song(
  seconds: number,
  bar: number,
  phrases: readonly (readonly number[])[],
  how: Partial<Playing>,
) {
  const out = silence(seconds);
  for (let n = 0; n * bar < seconds - 0.4; n++)
    phrase(out, 0.05 + n * bar, phrases[n % phrases.length], {
      ...PLAIN,
      rings: 2.6,
      ...how,
    });
  return faded(out);
}
const PIECES: Record<string, (seconds: number) => Float32Array> = {
  "tune-ends": (seconds) => tune(seconds, 0.06, 1),
  "tune-button": (seconds) => tune(seconds, 0.02, 0.85),
  "tune-asks": (seconds) => tune(seconds, 0.02, 0.9),
  "slow-night": (seconds) =>
    song(seconds, 2.6, [NOTES, [5, 8, 7, 2], NOTES, [3, 7, 5, 0]], {
      loud: 0.62,
    }),
  "a-customer": (seconds) =>
    song(
      seconds,
      1.75,
      [
        [7, 12, 10, 15],
        [5, 10, 8, 12],
        [7, 12, 10, 7],
      ],
      {
        pace: 0.8,
        loud: 0.62,
        rings: 1.6,
      },
    ),
  whispers: (seconds) =>
    song(
      seconds,
      3.1,
      [
        [-5, -2, -3, -9],
        [-7, -4, -5, -10],
      ],
      {
        pace: 1.3,
        loud: 0.62,
        rings: 1.2,
        bell: 0.4,
      },
    ),
  "off-we-go": (seconds) =>
    song(
      seconds,
      1.08,
      [
        [12, 15, 14, 19],
        [10, 14, 12, 17],
        [12, 15, 14, 8],
        [7, 12, 10, 15],
      ],
      { pace: 0.6, loud: 0.7, rings: 1.1 },
    ),
  "slow-fall": (seconds) =>
    song(seconds, 9, [[15, 12, 10, 3]], { pace: 1.7, string: 0, bell: 3 }),
  lullaby: (seconds) =>
    song(seconds, 2.9, [NOTES, [3, 7, 5, 0]], {
      pace: 1.35,
      loud: 0.7,
      string: 0.45,
      bell: 1.7,
    }),
};
export function playMusic(piece: string, seconds: number) {
  const play = PIECES[piece];
  if (!play) throw new Error(`No piece of music called "${piece}"`);
  return play(seconds);
}
