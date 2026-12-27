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

/** The tune once through, `after` seconds in, over before `seconds`. */
function tune(seconds: number, after: number, loud: number) {
  const out = silence(seconds);
  const add = (from: number, notes: Float32Array, k: number) =>
    notes.forEach((v, i) => {
      const to = samples(from) + i;
      if (to < out.length) out[to] += v * k;
    });
  KNOCK_RHYTHM.forEach((at, i) => {
    const hz = A3 * semitones(NOTES[i]);
    const from = after + at;
    const left = seconds - from;
    add(from, pluck(hz, left, 2.4), 0.3 * loud);
    add(from, bell(hz * 4, left), 0.045 * loud);
    if (i === 0 || i === 3) add(from, pluck(hz / 4, left, 3.4), 0.34 * loud);
  });
  // Nothing is left of it at its end.
  const fade = samples(0.32);
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  return out;
}
const PIECES: Record<string, (seconds: number) => Float32Array> = {
  "tune-ends": (seconds) => tune(seconds, 0.06, 1),
  "tune-button": (seconds) => tune(seconds, 0.02, 0.85),
};
export function playMusic(piece: string, seconds: number) {
  const play = PIECES[piece];
  if (!play) throw new Error(`No piece of music called "${piece}"`);
  return play(seconds);
}
