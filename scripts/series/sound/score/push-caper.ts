/**
 * The race to the oven as a cartoon orchestra plays it. A plucked bass walks,
 * a reed sings the tune where nobody speaks, and every new danger brings one
 * more player. Joke lines stand bare; the whole orchestra has the tune once:
 * while the nut is in the air, and its last note is the blast.
 */
import type { Stereo } from "../mix";
import { KNOCK_RHYTHM, NOTES } from "../tune";
import { barsAt, beatOf, beatsIn, timeOf, type Bars } from "./beats";
import type { FirstPush, SecondPush } from "./marks";
import { orchestraOn, type Orchestra, type Seats } from "./orchestra";
import { theStage } from "./stage";

const SEATS: Seats = {
  lowPluck: { pan: 0.25, db: 2 },
  highPluck: { pan: -0.4, db: -4 },
  reed: { pan: 0.35, db: -5 },
  shortBow: { pan: -0.45, db: -8 },
  longBow: { pan: -0.35, db: -8 },
  tremble: { pan: -0.35, db: -8 },
  tuba: { pan: 0.4, db: -4 },
  horns: { pan: -0.2, db: -5 },
  kettledrum: { pan: 0.1, db: -5 },
  block: { pan: -0.55, db: -15 },
  brush: { pan: 0.5, db: -17 },
};
/** Beats a minute: a trot, then a run. */
const TROTS = 148,
  RUNS = 160;

/** The bass, a note a beat, in semitones about A3 as everything here: it steps
 *  down from home by half steps, and its last two lead back. */
const WALKS_DOWN = [-12, -5, -12, -5, -14, -7, -15, -7, -16, -9, -17, -13];
const LEADS_HOME = [-17, -13] as const;
const walkOf = (beats: number) =>
  Array.from({ length: beats }, (_, beat) =>
    beat >= beats - 2
      ? LEADS_HOME[beat - beats + 2]
      : WALKS_DOWN[beat % WALKS_DOWN.length],
  );
/** Under the tune, one note for each of its four; and what is plucked over it
 *  between the beats. */
interface Under {
  bass: readonly number[];
  chords: readonly (readonly number[])[];
}
const UNDER_ASKS: Under = {
  bass: [-12, -14, -15, -16],
  chords: [
    [3, 7],
    [2, 5],
    [0, 5],
    [0, 3],
  ],
};
const UNDER_ANSWERS: Under = {
  bass: [-7, -9, -10, -11],
  chords: [
    [-4, 0],
    [-5, -2],
    [-2, 5],
    [-4, 5],
  ],
};

function bassWalks(
  o: Orchestra,
  bars: Bars,
  bass: readonly number[],
  loud = 1,
) {
  for (const beat of beatsIn(bars))
    o.play("lowPluck", {
      ...{ at: timeOf(bars, beat), high: bass[beat % bass.length] },
      ...{ for: beatOf(bars) * 0.95, loud: loud * (beat % 2 ? 0.8 : 1) },
    });
}
/** The "cha" after each "oom". */
function chordsBetween(
  o: Orchestra,
  bars: Bars,
  chords: readonly (readonly number[])[],
) {
  for (const beat of beatsIn(bars))
    o.together(
      "highPluck",
      timeOf(bars, beat + 0.5),
      chords[beat % chords.length],
      0.16,
      0.8,
    );
}
/** A player who comes in only `from` then on joins at the nearest beat. */
const JOINS_S = 0.05;
const joined = (bars: Bars, from: number, every: number, first = 0) =>
  beatsIn(bars, every, first)
    .map((beat) => ({ beat, at: timeOf(bars, beat) }))
    .filter(({ at }) => at >= from - JOINS_S);
const taps = (o: Orchestra, bars: Bars, loud = 1, from = bars.from) =>
  o.play(
    "block",
    joined(bars, from, 1, 0.5).map(({ at }, i) => ({
      ...{ at, high: i % 2 ? 24 : 19, for: 0.1, loud },
    })),
  );
const brushes = (o: Orchestra, bars: Bars, from = bars.from) =>
  o.play(
    "brush",
    joined(bars, from, 0.5).map(({ at, beat }) => ({
      ...{ at, high: 0, for: beatOf(bars) * 0.42, loud: beat % 1 ? 1 : 0.45 },
    })),
  );
/** A melody in beats: when, how high, how long. */
type Sung = readonly (readonly [beat: number, high: number, lasts: number])[];
const sung = (bars: Bars, melody: Sung, loud = 1) =>
  melody
    .filter(([beat]) => beat < bars.beats)
    .map(([beat, high, lasts]) => ({
      ...{ at: timeOf(bars, beat), high, loud },
      for: lasts * beatOf(bars),
    }));
/** Reed below, plucked strings an octave over it. */
function tuneOf(o: Orchestra, bars: Bars, melody: Sung) {
  o.play("reed", sung(bars, melody));
  o.play(
    "highPluck",
    sung(bars, melody).map((it) => ({ ...it, high: it.high + 12, for: 0.3 })),
  );
}
/** The whole orchestra on one short chord. */
function hits(
  o: Orchestra,
  at: number,
  low: number,
  chord: readonly number[],
  loud = 1,
) {
  o.play("kettledrum", { at, high: low, for: 0.7, loud });
  o.play("tuba", { at, high: low, for: 0.13, loud });
  o.play("lowPluck", { at, high: low, for: 0.4, loud });
  o.together("horns", at, chord, 0.12, 0.55 * loud);
  o.together(
    "highPluck",
    at,
    chord.map((it) => it + 12),
    0.25,
    loud,
  );
}

/** The knocks' rhythm in beats: one, then two close together, then one. */
const [FIRST, SECOND, THIRD, FOURTH] = [0, 1, 1.5, 2.5] as const;
/** The series' four notes, and two that lead on. */
const ASKS: Sung = [
  [FIRST, NOTES[0], 0.55],
  [SECOND, NOTES[1], 0.3],
  [THIRD, NOTES[2], 0.7],
  [FOURTH, NOTES[3], 0.4],
  [3, 5, 0.3],
  [3.5, 6, 0.3],
];
/** The same a fourth higher, and it falls where the first one stood still. */
const ANSWERS: Sung = [
  [FIRST, 12, 0.55],
  [SECOND, 15, 0.3],
  [THIRD, 14, 0.7],
  [FOURTH, 8, 0.4],
  [3, 7, 0.3],
  [3.5, 8, 0.3],
];

export function firstPushCaper(seconds: number, m: FirstPush): Stereo {
  const stage = theStage(seconds, [m.hush]),
    o = orchestraOn(stage, SEATS);
  const run = barsAt(m.grabs, m.backsAway, TROTS, 4),
    sings = barsAt(m.backsAway, m.caught, TROTS, 2),
    climbs = barsAt(m.caught, m.leaves, TROTS, 1);
  // The grab: all of them once, and the bass is off.
  hits(o, m.grabs, -12, [0, 3, 7]);
  bassWalks(o, run, walkOf(run.beats), 0.95);
  // Voltkit runs after it: the wood. It talks to the box: the brush.
  taps(o, run, 1, m.lunges);
  brushes(o, run, m.answers);
  // Nobody speaks any more: the tune.
  bassWalks(o, sings, UNDER_ASKS.bass);
  chordsBetween(o, sings, UNDER_ASKS.chords);
  taps(o, sings, 0.8);
  tuneOf(o, sings, ASKS);
  // The box is caught: a jolt; the answer climbs with the charge.
  hits(o, m.caught, -17, [-1, 5, 7], 0.9);
  const steps = [8, 9, 10, 11, 12],
    each = (m.leaves - m.caught) / steps.length;
  steps.forEach((high, i) => {
    const at = m.caught + (i + (i ? 0 : 0.35)) * each;
    o.play("reed", { at, high, for: each * 0.6, loud: 0.7 + 0.08 * i });
    o.play("highPluck", {
      at,
      high: high + 12,
      for: 0.2,
      loud: 0.7 + 0.08 * i,
    });
  });
  o.play(
    "lowPluck",
    beatsIn(climbs, 0.5, 0.5).map((beat, i) => ({
      ...{ at: timeOf(climbs, beat), high: -16 + i, for: 0.16, loud: 0.9 },
    })),
  );
  // The bolt: one long slide up, and it strikes.
  const flies = m.hits - m.leaves;
  o.play("longBow", { at: m.leaves, high: 12, slides: 19, for: flies });
  o.roll("kettledrum", -17, m.leaves, m.hits, [0.15, 0.5]);
  hits(o, m.hits, -17, [-1, 5, 11]);
  // The sack swells; then nobody breathes.
  o.play("tremble", {
    at: m.hits + 0.08,
    high: 7,
    slides: 8,
    for: m.hush - m.hits,
  });
  o.play("tremble", {
    at: m.hits + 0.08,
    high: 11,
    slides: 12,
    for: m.hush - m.hits,
  });
  o.roll("kettledrum", -17, m.hits + 0.1, m.hush, [0.2, 0.85]);
  o.play("kettledrum", { at: m.bursts, high: -12, for: 0.6, loud: 1.1 });
  o.play("tuba", { at: m.bursts, high: -12, for: 0.25, loud: 1.1 });
  return stage.heard();
}

export function secondPushCaper(seconds: number, m: SecondPush): Stereo {
  const stage = theStage(seconds, [m.whichOne, m.tooLate, m.hush]),
    o = orchestraOn(stage, SEATS);
  // The leap: up the scale, and it lands with all of them.
  const scale = [-5, -2, 0, 2, 5, 7, 9],
    up = (m.lands - m.leaps) / scale.length;
  scale.forEach((high, i) =>
    o.play("highPluck", {
      ...{ at: m.leaps + i * up, high, for: 0.25, loud: 0.6 + 0.07 * i },
    }),
  );
  hits(o, m.lands, -12, [3, 7, 12]);
  // Alone at the box it is quick: the tune's answer, over all that plays.
  const alone = barsAt(m.lands, m.held, RUNS, 2);
  bassWalks(o, alone, UNDER_ANSWERS.bass);
  chordsBetween(o, alone, UNDER_ANSWERS.chords);
  brushes(o, alone);
  tuneOf(o, alone, ANSWERS);
  // Voltkit holds: the bass treads on the spot, a drum with every shove.
  const treads = barsAt(m.held, m.harder, TROTS, 2);
  hits(o, m.held, -11, [2, 5], 0.8);
  for (const beat of beatsIn(treads)) {
    const at = timeOf(treads, beat);
    o.play("lowPluck", { at, high: beat % 2 ? -11 : -12, for: 0.3 });
    if (beat % 2 === 0 && beat)
      o.play("kettledrum", { at, high: -12, for: 0.35, loud: 0.5 });
  }
  taps(o, treads, 0.7);
  // It goes again: up by half steps, and off into nothing.
  const slides = barsAt(m.harder, m.whichOne, 2 * RUNS, 3);
  for (const beat of beatsIn(slides)) {
    const at = timeOf(slides, beat),
      high = -12 + beat + 1;
    o.play("lowPluck", { at, high, for: 0.18, loud: 0.8 + 0.08 * beat });
    o.play("shortBow", {
      at,
      high: high + 12,
      for: 0.09,
      loud: 0.4 + 0.12 * beat,
    });
  }
  brushes(o, { ...slides, beats: Math.ceil(slides.beats / 2) });
  // (Nothing under "Which one?".) Three walls, each a half step higher.
  const walls = [m.heels, m.shoves, m.shovesAgain, m.tooLate];
  walls.slice(0, 3).forEach((at, i) => {
    const low = -17 + i,
      until = walls[i + 1],
      between = barsAt(at, until, 2 * RUNS, 2);
    hits(o, at, low, [low + 13, low + 19], 0.85 + 0.1 * i);
    for (const beat of beatsIn(between, 1, 1))
      o.play("lowPluck", {
        ...{ at: timeOf(between, beat), high: low + (beat % 2 ? 12 : 0) },
        ...{ for: 0.17, loud: 0.65 + 0.1 * i },
      });
  });
  // Mossloth's arm: one low reed has all the time in the world.
  const slow = (m.alone - m.tooLate) / 2;
  o.play("reed", {
    at: m.tooLate + 0.06,
    high: -12,
    for: slow * 0.8,
    loud: 1.2,
  });
  o.play("reed", {
    at: m.tooLate + 0.06 + slow,
    high: -17,
    for: slow * 0.75,
    loud: 1.2,
  });
  // Pyranda alone: it trembles. With each "sorry" everything goes a step up.
  const third = [-12, -10, -9, -7],
    starts = [m.alone + 0.05, m.sorry, m.sorryAgain, m.sorryLoud, m.throws];
  third.forEach((low, i) => {
    const from = starts[i],
      until = starts[i + 1],
      beats = barsAt(from, until, 2 * TROTS, 2);
    o.play("tremble", {
      at: from,
      high: low + 7,
      for: until - from,
      loud: 0.5 + 0.17 * i,
    });
    if (i)
      o.play("kettledrum", {
        at: from,
        high: low,
        for: 0.5,
        loud: 0.55 + 0.12 * i,
      });
    for (const beat of beatsIn(beats))
      o.play("lowPluck", {
        ...{ at: timeOf(beats, beat), high: low, for: 0.16 },
        loud: (beat % 2 ? 0.45 : 0.7) + 0.08 * i,
      });
  });
  // It throws: now all of them have the tune, as long as the nut flies.
  flight(o, m);
  // The last of the four notes is the blast.
  const last = NOTES[3];
  hits(o, m.bursts, -9, [-2, last, 7], 1.25);
  o.play("horns", { at: m.bursts, high: last, for: 0.45, loud: 0.9 });
  o.play("longBow", { at: m.bursts, high: last + 12, for: 0.35 });
  return stage.heard();
}
function flight(o: Orchestra, m: SecondPush) {
  const pace = (m.bursts - m.throws) / KNOCK_RHYTHM[3],
    at = KNOCK_RHYTHM.map((it) => m.throws + it * pace);
  hits(o, m.throws, -12, [0, 3], 1);
  NOTES.slice(0, 3).forEach((high, i) => {
    const lasts = Math.min(at[i + 1], m.hush) - at[i] - 0.03;
    o.play("horns", { at: at[i], high, for: lasts });
    o.play("longBow", { at: at[i], high: high + 12, for: lasts, loud: 1.1 });
  });
  const races = barsAt(m.throws, m.bursts, RUNS, 4),
    runs = [-12, 0, -11, 1, -10, 2, -9, 3, -8, 4, -7, 5, -6, 6];
  beatsIn(races, 0.5).forEach((beat, i) =>
    o.play("lowPluck", {
      ...{ at: timeOf(races, beat), high: runs[i % runs.length], for: 0.18 },
      loud: beat % 1 ? 0.75 : 1,
    }),
  );
  o.play(
    "kettledrum",
    beatsIn(races, 2, 2).map((beat) => ({
      ...{ at: timeOf(races, beat), high: -12, for: 0.4, loud: 0.7 },
    })),
  );
  brushes(o, races);
}
