/**
 * What is played in the kitchen: the tune at a run, on tiptoe and as a cooking
 * show's; and the two ways it goes wrong. The box's: its notes in the knocks'
 * rhythm, the last one missing. The ink's: the same notes from last to first,
 * long even bows, never that rhythm. All are equally loud: a cue says how loud
 * it is to be (`loud`).
 */
import type { Stretch } from "../engine/scene";
import { ease } from "../engine/time";
import {
  envelope,
  fromDb,
  laidOver,
  RATE,
  semitones,
  silence,
  sound,
} from "./dsp";
import { onPhone, together, windows } from "./heard";
import { bowed } from "./suspense";
import {
  faded,
  KNOCK_RHYTHM,
  note,
  NOTES,
  PLAIN,
  song,
  type Played,
  type Time,
} from "./tune";

/** How loud every one of them is on a phone, in dB; and what counts as sound. */
const LEVEL_DB = -21;
const HEARD_DB = -50;
export function leveled(piece: Float32Array) {
  const small = onPhone(piece),
    list = windows([small, small], 0, piece.length / RATE).filter(
      ({ db }) => db > HEARD_DB,
    ),
    gain = fromDb(LEVEL_DB - together(list));
  return piece.map((v) => v * gain);
}
/** While it holds its breath almost nothing of it is left. */
const HELD = { left: 0.06, over: 0.18 } as const;
const breathHeld = (piece: Float32Array, holds?: Stretch) =>
  holds
    ? piece.map((v, i) => {
        const t = i / RATE,
          held =
            ease(t, holds.from, holds.from + HELD.over) *
            (1 - ease(t, holds.to, holds.to + HELD.over));
        return v * (1 - held * (1 - HELD.left));
      })
    : piece;

const up = (by: number, phrases: readonly (readonly number[])[]) =>
  phrases.map((notes) => notes.map((n) => n + by));
const RUNS = [
  [12, 15, 14, 19],
  [10, 14, 12, 17],
  [12, 17, 15, 20],
  [7, 12, 10, 15],
];
const COOKS = [
  [7, 12, 10, 15],
  [10, 14, 12, 17],
  [7, 12, 10, 14],
  [5, 10, 8, 12],
];

/** One long bow: how high in semitones about A3, from when to when. */
interface Bow extends Stretch {
  at: number;
  loud?: number;
}
/** How a bow comes in and lets go, in seconds. */
const BOWS = { in: 0.28, out: 0.35, bright: 0.45 } as const;
export function onBows(seconds: number, bows: readonly Bow[]) {
  const out = silence(seconds);
  for (const { at, from, to, loud = 1 } of bows) {
    const hz = 220 * semitones(at),
      lasts = Math.min(to, seconds) - from;
    laidOver(
      out,
      sound(
        lasts,
        (t) =>
          bowed(hz, t, BOWS.bright) * envelope(t, lasts, BOWS.in, BOWS.out),
      ),
      from,
      loud,
    );
  }
  return out;
}
export const played = (piece: Float32Array): Played => ({
  sound: piece,
  lastNote: piece.length / RATE,
});

/** Under a shadow that grows: a new low bow after each chop, a half step up. */
const CHOPS_EVERY = 1.1;
const lowBows = ({ seconds }: Time) =>
  played(
    onBows(
      seconds,
      [0, 1, 2, 3].map((n) => ({
        at: n - 12,
        from: n * CHOPS_EVERY,
        // (The last two are longer: nobody chops any more.)
        to: n < 2 ? (n + 1) * CHOPS_EVERY + 0.25 : n === 2 ? 4.2 : seconds,
        loud: 0.7 + 0.1 * n,
      })),
    ),
  );

/** A music box that runs down: slower and lower, the strings out first, the
 *  bell last; its last note never comes. */
const RUNS_DOWN = { slows: 0.55, sinks: 2 } as const;
function runsDown({ seconds }: Time) {
  const out = silence(seconds);
  const notes = [7, 12, 10, 15, 7, 10, 9],
    rhythm = [...KNOCK_RHYTHM, ...KNOCK_RHYTHM.map((at) => at + 2)];
  notes.forEach((n, i) => {
    const k = i / (notes.length - 1),
      at = 0.05 + rhythm[i] * (1 + RUNS_DOWN.slows * k * k);
    if (at < seconds)
      note(
        ...([out, at, n - RUNS_DOWN.sinks * k, seconds - at] as const),
        { ...PLAIN, string: Math.max(0, 1 - 1.6 * k), bell: 1.4 + k },
        i % 4 === 0,
      );
  });
  return played(faded(out));
}

/** The lamps go so long before its end, and each takes a voice of it: the
 *  third one takes the tune itself. (The last takes the dread: ep2/sound/library-cues.ts.) */
const LAMPS_GO = { thin: 1.05, high: 0.4, low: 0 } as const;
/** The first of its four bows, and each one's length. */
const INK_BOW = 1.2;
function inkTune({ seconds }: Time) {
  const bows = [...NOTES].reverse().map((n, i) => ({
    at: n - 12,
    from: i * INK_BOW,
    to:
      i === NOTES.length - 1
        ? seconds - LAMPS_GO.low
        : (i + 1) * INK_BOW + 0.45,
  }));
  const out = onBows(seconds, bows);
  laidOver(
    out,
    onBows(
      seconds - LAMPS_GO.high,
      bows
        .filter(({ from }) => from < seconds - LAMPS_GO.high - 0.7)
        .map((bow) => ({ ...bow, at: bow.at + 12, loud: 0.35 })),
    ),
    0,
  );
  // One thin string, high above, from where the ink is seen.
  const thin = seconds - LAMPS_GO.thin - INK_BOW;
  laidOver(
    out,
    sound(
      thin,
      (t) =>
        Math.sin(
          2 * Math.PI * 1318.5 * t + 0.5 * Math.sin(2 * Math.PI * 5 * t),
        ) *
        0.07 *
        envelope(t, thin, 1, 0.4),
    ),
    INK_BOW,
  );
  return played(out);
}

/** Half as fast as it knocks, on a small music box a hair out of tune. */
const BOX_TUNE = { pace: 1.7, off: 0.14 } as const;
function boxTune({ seconds }: Time) {
  const out = silence(seconds),
    alone = { ...PLAIN, string: 0, bell: 3 };
  for (const i of [0, 1, 2])
    for (const off of [0, BOX_TUNE.off]) {
      const at = 0.02 + KNOCK_RHYTHM[i] * BOX_TUNE.pace;
      note(out, at, NOTES[i] - 12 + off, seconds - at, alone, false);
    }
  return played(faded(out));
}

const PLAYED: Record<string, (time: Time) => Played> = {
  "kitchen-chase": (time) =>
    song(time, 1, RUNS, RUNS[0], { pace: 0.5, rings: 0.9 }),
  "kitchen-chase-high": (time) =>
    song(time, 0.84, up(3, RUNS), up(3, RUNS)[0], { pace: 0.42, rings: 0.7 }),
  // Its last note is a half step low.
  "on-tiptoe": (time) =>
    song(...([time, 2.43, [NOTES, [5, 8, 7, 2]], [7, 10, 9, 2]] as const), {
      pace: 0.95,
      rings: 0.4,
      bell: 0.25,
    }),
  "low-bows": lowBows,
  "cooking-show": (time) =>
    song(time, 1.5, COOKS, COOKS[0], { pace: 0.66, rings: 1.1, bell: 1.6 }),
  "cooking-slower": (time) =>
    song(time, 2.1, COOKS, COOKS[0], { pace: 0.95, rings: 1.5, bell: 1.4 }),
  "cooking-runs-down": runsDown,
  "ink-tune": inkTune,
  "box-tune": boxTune,
};
export const KITCHEN_PIECES = Object.fromEntries(
  Object.entries(PLAYED).map(([name, play]) => [
    name,
    (time: Time): Played => {
      const { sound: piece, lastNote } = play(time);
      return { sound: breathHeld(leveled(piece), time.holds), lastNote };
    },
  ]),
);
