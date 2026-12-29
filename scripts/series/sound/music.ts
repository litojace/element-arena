/**
 * The series' tune: four notes in the rhythm the box knocks in, one, then
 * two close together, then one. Plucked wood and a small bell, made here.
 */
import type { MusicCue, Stretch } from "../engine/scene";
import { envelope, laidOver, samples, semitones, silence, sound } from "./dsp";
import { playSuspense } from "./suspense";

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
  KNOCK_RHYTHM.forEach((at, i) => {
    const from = after + at * how.pace;
    const left = Math.min(how.rings, seconds - from);
    if (left > 0) note(out, from, notes[i], left, how, i === 0 || i === 3);
  });
}
/** One of them, `rings` seconds long; `low`: with the low string under it. */
function note(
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
function faded(out: Float32Array) {
  const fade = samples(0.32);
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  return out;
}
/** How long a last note rings before it is gone. */
export const RINGS_OUT = 1.45;
/** A piece as it is played, and when its last note starts. */
export interface Played {
  sound: Float32Array;
  lastNote: number;
}
/** How long a piece has, and whether it is to be cut off in the middle. */
interface Time {
  seconds: number;
  stops: boolean;
  /** Where it holds its breath, in its own seconds. */
  holds?: Stretch;
  /** And where its highest voice climbs, in the same. */
  climbs?: Stretch;
}
/** The last of the four notes, in seconds from the first. */
const lastAt = (pace: number) => KNOCK_RHYTHM[3] * pace;

/** Four notes, once. */
function once(
  { seconds }: Time,
  notes: readonly number[],
  how: Partial<Playing>,
): Played {
  const out = silence(seconds),
    after = 0.02;
  phrase(out, after, notes, { ...PLAIN, ...how });
  return {
    sound: faded(out),
    lastNote: after + lastAt(how.pace ?? PLAIN.pace),
  };
}
/** Phrases one after the other, `bar` seconds each, round and round, then the
 *  one that closes, as late as it still has time to ring out. */
function song(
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
/** Only the last of the tune's notes: the question it ends on. */
function lastNote({ seconds }: Time): Played {
  const out = silence(seconds);
  note(out, 0, NOTES[3], seconds, { ...PLAIN, bell: 1.6 }, true);
  return { sound: faded(out), lastNote: 0 };
}
/** The way home: down to the note the tune is about. */
const HOME = [3, 7, 5, 0] as const;
/** The same, and its very last note a half step too high. */
const NOT_HOME = [3, 7, 5, 1] as const;
const PIECES: Record<string, (time: Time) => Played> = {
  "tune-ends": (time) => once(time, NOTES, {}),
  "tune-button": (time) => once(time, NOTES, { loud: 0.85 }),
  "last-note": lastNote,
  suspense: ({ seconds, holds, climbs }) => ({
    sound: playSuspense(seconds, holds, climbs),
    lastNote: seconds,
  }),
  "slow-night": (time) =>
    song(time, 2.6, [NOTES, [5, 8, 7, 2]], HOME, { loud: 0.62 }),
  "a-customer": (time) =>
    song(
      time,
      1.75,
      [
        [7, 12, 10, 15],
        [5, 10, 8, 12],
        [7, 12, 10, 7],
      ],
      [7, 12, 10, 12],
      {
        pace: 0.8,
        loud: 0.62,
        rings: 1.6,
      },
    ),
  whispers: (time) =>
    song(
      time,
      3.1,
      [
        [-5, -2, -3, -9],
        [-7, -4, -5, -10],
      ],
      [-5, -2, -4, -12],
      {
        pace: 1.3,
        loud: 0.62,
        rings: 1.2,
        bell: 0.4,
      },
    ),
  "off-we-go": (time) =>
    song(
      time,
      1.08,
      [
        [12, 15, 14, 19],
        [10, 14, 12, 17],
        [12, 15, 14, 8],
        [7, 12, 10, 15],
      ],
      [12, 15, 14, 12],
      { pace: 0.6, loud: 0.7, rings: 1.1 },
    ),
  "slow-fall": (time) =>
    once(time, [15, 12, 10, 3], { pace: 2.16, string: 0, bell: 3 }),
  lullaby: (time) =>
    song(time, 2.9, [NOTES], NOT_HOME, {
      pace: 1.35,
      loud: 0.7,
      string: 0.45,
      bell: 1.7,
    }),
};
export function playMusic(cue: MusicCue) {
  const { piece, from, to, stops = false, holds, climbs } = cue;
  const inItsOwn = (it?: Stretch) =>
    it && { from: it.from - from, to: it.to - from };
  const play = PIECES[piece];
  if (!play) throw new Error(`No piece of music called "${piece}"`);
  const played = play({
      seconds: to - from,
      stops,
      holds: inItsOwn(holds),
      climbs: inItsOwn(climbs),
    }),
    ends = from + played.lastNote + RINGS_OUT;
  if (!stops && ends > to + 1e-6)
    throw new Error(
      `"${piece}" at ${from} s rings until ${ends.toFixed(2)} s: ${to} s cuts it off`,
    );
  return played;
}
