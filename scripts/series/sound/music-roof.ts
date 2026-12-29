/**
 * What is played on the roof: the tune worn out by forty floors; Coilemur's,
 * on a toy piano, too fast and too happy; the ink's under the rain, and whole
 * for the first time; four warm plucks, the box's own rhythm; and a music box
 * that winds down over the sleepers. All equally loud, as in music-kitchen.ts.
 */
import { envelope, laidOver, semitones, silence, sound } from "./dsp";
import { leveled, onBows, played } from "./music-kitchen";
import {
  faded,
  KNOCK_RHYTHM,
  note,
  NOTES,
  once,
  phrase,
  PLAIN,
  type Played,
  type Time,
} from "./tune";

/** The walking tune, tired: each phrase later than the last; for its second
 *  half the low string is gone, and at last its last note. */
const TIRED = { bar: 2.5, slower: 0.16, lowFor: 2 } as const;
function walksTired({ seconds }: Time): Played {
  const out = silence(seconds),
    phrases = [NOTES, [5, 8, 7, 2]];
  let at = 0.05,
    last = 0;
  for (let n = 0; at + 0.6 < seconds; n++) {
    const bar = TIRED.bar + n * TIRED.slower,
      isLast = at + 2 * bar - 1 > seconds,
      pace = 1.15 + 0.08 * n;
    for (const [i, beat] of KNOCK_RHYTHM.entries()) {
      const from = at + beat * pace;
      if (from >= seconds || (isLast && i === NOTES.length - 1)) continue;
      note(
        ...([
          out,
          from,
          phrases[n % 2][i],
          Math.min(2, seconds - from),
        ] as const),
        { ...PLAIN, bell: 0.5 },
        n < TIRED.lowFor && (i === 0 || i === 3),
      );
      last = from;
    }
    at += bar;
  }
  return { sound: faded(out), lastNote: last };
}

/** A small hammer on a small steel rod. */
const TOY = [
  { over: 1, loud: 1, dies: 0.34 },
  { over: 2.03, loud: 0.45, dies: 0.16 },
  { over: 5.42, loud: 0.2, dies: 0.05 },
] as const;
const toyNote = (semis: number) => {
  const hz = 440 * semitones(semis);
  return sound(
    0.8,
    (t) =>
      TOY.reduce(
        (sum, { over, loud, dies }) =>
          sum +
          Math.sin(2 * Math.PI * hz * over * t) * loud * Math.exp(-t / dies),
        0,
      ) *
      0.3 *
      envelope(t, 0.8, 0.002, 0.1),
  );
};
/** How far each key is out of tune, in semitones. */
const SOUR = [0.16, -0.12, 0.2, 0.05, -0.17] as const;
const TOY_TUNE = [
  [0, 7, 10, 9, 15],
  [3, 5, 8, 7, 12],
  [0, 7, 12, 10, 15],
  [3, 10, 9, 7, 12],
] as const;
/** As the knock goes, a pick-up before each beat, and much too fast. */
const TOY_BEATS = [0, 0.17, 0.34, 0.425, 0.595] as const,
  TOY_BAR = 0.8;
function toyPiano({ seconds }: Time): Played {
  const out = silence(seconds);
  let at = 0.01;
  for (let bar = 0; at < seconds; bar++, at += TOY_BAR)
    TOY_TUNE[bar % TOY_TUNE.length].forEach((n, i) => {
      const from = at + TOY_BEATS[i];
      if (from < seconds)
        laidOver(out, toyNote(n + SOUR[(bar + i) % SOUR.length]), from);
    });
  return played(faded(out));
}
/** One of its notes doesn't go away; a half step comes in over it. */
function toyStuck({ seconds }: Time): Played {
  const key = (semis: number, lasts: number) =>
    sound(lasts, (t) => {
      const w = 2 * Math.PI * 440 * semitones(semis) * t;
      return (
        (Math.sin(w) + 0.45 * Math.sin(2.03 * w) + 0.12 * Math.sin(3.01 * w)) *
        (0.8 + 0.2 * Math.sin(2 * Math.PI * 6 * t)) *
        0.2 *
        envelope(t, lasts, 0.02, 0.008)
      );
    });
  const out = key(3, seconds),
    joins = Math.min(0.55, seconds / 2);
  laidOver(out, key(4, seconds - joins), joins, 0.8);
  return played(out);
}

/** The ink's four notes: the tune's from last to first, on low bows. */
const INK = [...NOTES].reverse().map((n) => n - 12);
/** One low note, and the first two bows of it, half heard. */
const UNDER_RAIN = { low: -17, first: 0.5, bow: 1.5 } as const;
const inkUnderRain = ({ seconds }: Time) =>
  played(
    onBows(seconds, [
      { at: UNDER_RAIN.low, from: 0, to: seconds + 0.3 },
      ...[0, 1].map((i) => ({
        at: INK[i],
        from: UNDER_RAIN.first + i * UNDER_RAIN.bow,
        to: UNDER_RAIN.first + (i + 1) * UNDER_RAIN.bow + 0.3,
        loud: 0.6,
      })),
    ]),
  );
/** All four, one after the other. */
const INK_BOW = 0.7;
const inkWhole = ({ seconds }: Time) =>
  played(
    onBows(
      seconds,
      INK.map((at, i) => ({
        at,
        from: i * INK_BOW,
        to: i === INK.length - 1 ? seconds : (i + 1) * INK_BOW + 0.25,
      })),
    ),
  );
/** What the last picture stands on. */
const darkNote = ({ seconds }: Time) =>
  played(
    onBows(seconds, [
      { at: -17, from: 0, to: seconds },
      { at: -16, from: 0.25, to: seconds, loud: 0.5 },
    ]),
  );

/** A music box: slower with every note, its very last never comes. */
const WINDS_DOWN = { slows: 1.15 } as const;
function musicBox({ seconds }: Time): Played {
  const out = silence(seconds),
    bars = [NOTES, [5, 8, 7, 2], NOTES],
    beats = bars.flatMap((notes, bar) =>
      notes.map((n, i) => ({ n, at: bar * 1.9 + KNOCK_RHYTHM[i] })),
    ),
    sung = beats.slice(0, -1),
    slowed = (at: number) => at * (1 + (WINDS_DOWN.slows * at) / 10),
    // The one that is missing would fall on the end.
    fits = (seconds - 0.35) / slowed(beats.at(-1)!.at);
  for (const { n, at } of sung) {
    const from = 0.05 + slowed(at) * fits;
    note(
      ...([out, from, n, Math.min(1.6, seconds - from)] as const),
      { ...PLAIN, string: 0, bell: 3 },
      false,
    );
  }
  return played(faded(out));
}
/** Goodbye: once, up and home. */
function goodbye(time: Time) {
  const out = silence(time.seconds);
  phrase(out, 0.02, [3, 7, 10, 12], { ...PLAIN, pace: 1.1, bell: 1.2 });
  return played(faded(out));
}

const PLAYED: Record<string, (time: Time) => Played> = {
  "walks-tired": walksTired,
  "toy-piano": toyPiano,
  "toy-stuck": toyStuck,
  "ink-under-rain": inkUnderRain,
  "ink-whole": inkWhole,
  "dark-note": darkNote,
  "warm-plucks": (time) => once(time, NOTES, { bell: 0 }),
  "music-box": musicBox,
  goodbye,
};
export const ROOF_PIECES = Object.fromEntries(
  Object.entries(PLAYED).map(([name, play]) => [
    name,
    (time: Time): Played => {
      const { sound: piece, lastNote } = play(time);
      return { sound: leveled(piece), lastNote };
    },
  ]),
);
