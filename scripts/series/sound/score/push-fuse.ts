/**
 * The race to the oven as a fuse that burns down: a stick ticks, a deep drum
 * beats like a heart, and low strings chop three, three and two; never more than three parts at once. It starts from
 * next to nothing and only ever tightens: higher by a step, twice as many
 * strokes. There is no tune to hum until the horns give it, and as the nut
 * flies nearly everything falls away: a few bells and strings that climb.
 */
import type { Stretch } from "../../engine/scene";
import type { Stereo } from "../mix";
import { KNOCK_RHYTHM, NOTES } from "../tune";
import { barsAt, beatOf, beatsIn, timeOf, type Bars } from "./beats";
import { silencesOf, type FirstPush, type SecondPush } from "./marks";
import {
  orchestraOn,
  type ForPhones,
  type Orchestra,
  type Seats,
} from "./orchestra";
import { roomFrom } from "./overtones";
import { theStage } from "./stage";

const SEATS: Seats = {
  tick: { pan: 0.45, db: -13 },
  bigDrum: { pan: 0, db: -9 },
  kettledrum: { pan: 0.15, db: -8 },
  shortBow: { pan: -0.3, db: -4 },
  longBow: { pan: -0.4, db: -9 },
  tremble: { pan: 0.35, db: -9 },
  horns: { pan: 0.2, db: -4 },
  hornsSwell: { pan: 0.2, db: -3 },
  tuba: { pan: 0.1, db: -3 },
  bell: { pan: -0.15, db: -8 },
};
/** Its lows are most of it, and a phone has none: overtones where nobody
 *  speaks, in dB beside each low note. */
const OVERTONES: ForPhones["db"] = {
  bigDrum: 4,
  kettledrum: 4,
  tuba: 0,
  shortBow: 0,
};
const forPhones = (words: readonly Stretch[]): ForPhones => ({
  db: OVERTONES,
  room: roomFrom(words),
});
/** Beats a minute, four strokes in each. */
const BURNS = 120,
  FASTER = 132;
/** Eight strokes as three, three and two. */
const LEANS = [1, 0.4, 0.5, 0.95, 0.4, 0.5, 0.9, 0.55] as const;
/** What the low strings chop over their note: the half step that rubs. */
const RUBS = [0, 0, 0, 1, 0, 0, 7, 0] as const;

interface Chops {
  low: number;
  /** From so loud to so loud. */
  from: number;
  to: number;
  /** A half step up every so many strokes. */
  climbsEvery?: number;
}
/** Four strokes a beat. */
function chops(
  o: Orchestra,
  bars: Bars,
  { low, from, to, climbsEvery }: Chops,
) {
  const strokes = beatsIn(bars, 0.25);
  strokes.forEach((beat, i) =>
    o.play("shortBow", {
      at: timeOf(bars, beat),
      high:
        low +
        RUBS[i % RUBS.length] +
        (climbsEvery ? Math.floor(i / climbsEvery) : 0),
      for: beatOf(bars) * 0.13,
      loud:
        LEANS[i % LEANS.length] * (from + ((to - from) * i) / strokes.length),
    }),
  );
}
function ticks(o: Orchestra, bars: Bars, every: number, loud = 1) {
  o.play(
    "tick",
    beatsIn(bars, every).map((beat) => ({
      ...{ at: timeOf(bars, beat), high: beat % 1 ? 31 : 28, for: 0.05 },
      loud: loud * (beat % 1 ? 0.55 : 1),
    })),
  );
}
/** Dum-dum, once in two beats. */
const heart = (o: Orchestra, bars: Bars, loud = 1) =>
  o.play(
    "bigDrum",
    beatsIn(bars, 2).flatMap((beat) => [
      { at: timeOf(bars, beat), high: 0, for: 0.5, loud },
      { at: timeOf(bars, beat + 0.5), high: 0, for: 0.4, loud: 0.6 * loud },
    ]),
  );
/** Something hits: deep drum, low brass, and the horns' open fifth over it. */
function strikes(
  o: Orchestra,
  at: number,
  low: number,
  loud = 1,
  lasts = 0.16,
) {
  o.play("bigDrum", { at, high: 0, for: 0.9, loud });
  o.play("tuba", { at, high: low, for: lasts, loud });
  o.together("horns", at, [low + 12, low + 19], lasts, 0.7 * loud);
}

export function firstPushFuse(
  seconds: number,
  m: FirstPush,
  words: readonly Stretch[],
): Stereo {
  const stage = theStage(seconds, [{ from: m.hush, to: m.bursts }]),
    o = orchestraOn(stage, SEATS, forPhones(words));
  // One deep stroke, and the fuse is lit.
  const lit = barsAt(m.grabs, m.lunges, BURNS, 2),
    chased = barsAt(m.lunges, m.answers, BURNS, 2),
    closer = barsAt(m.answers, m.backsAway, BURNS, 2),
    alone = barsAt(m.backsAway, m.caught, BURNS, 2),
    charges = barsAt(m.caught, m.leaves, BURNS, 1);
  o.play("bigDrum", { at: m.grabs, high: 0, for: 1, loud: 1.1 });
  o.play("tuba", { at: m.grabs, high: -12, for: 0.5, loud: 0.8 });
  ticks(o, lit, 0.5);
  // One more with each of them: the strings, then the heart and a step up.
  ticks(o, chased, 0.5);
  chops(o, chased, { low: -12, from: 0.5, to: 0.75 });
  ticks(o, closer, 0.25);
  heart(o, closer, 0.7);
  chops(o, closer, { low: -11, from: 0.7, to: 0.95 });
  // Nobody speaks: the horns have the tune, broad and low.
  ticks(o, alone, 0.25);
  chops(o, alone, { low: -12, from: 0.95, to: 1.05 });
  const sings = (m.caught - m.backsAway) / KNOCK_RHYTHM[3];
  NOTES.forEach((high, i) => {
    const at = m.backsAway + KNOCK_RHYTHM[i] * sings,
      until = i < 3 ? m.backsAway + KNOCK_RHYTHM[i + 1] * sings : m.leaves;
    o.play("horns", {
      ...{ at, high: high - 12, for: until - at - 0.04 },
      loud: 0.85 + 0.1 * i,
    });
  });
  o.play("bigDrum", { at: m.caught, high: 0, for: 0.8 });
  // The charge: a half step up with every second stroke.
  ticks(o, charges, 0.25, 1.2);
  chops(o, charges, { low: -7, from: 0.95, to: 1.3, climbsEvery: 2 });
  // The bolt: only a string that goes up. It strikes.
  o.play("longBow", {
    at: m.leaves,
    high: 7,
    slides: 19,
    for: m.hits - m.leaves,
  });
  strikes(o, m.hits, -17, 1.05);
  // The sack swells: the whole room leans in, and stops.
  o.play("hornsSwell", { at: m.hits + 0.12, high: -5, for: m.hush - m.hits });
  o.play("hornsSwell", { at: m.hits + 0.12, high: 1, for: m.hush - m.hits });
  o.roll("kettledrum", -17, m.hits + 0.12, m.hush, [0.2, 1]);
  o.play("bigDrum", { at: m.bursts, high: 0, for: 1.1, loud: 1.3 });
  return stage.heard();
}

export function secondPushFuse(
  seconds: number,
  m: SecondPush,
  words: readonly Stretch[],
): Stereo {
  const stage = theStage(seconds, silencesOf(m)),
    o = orchestraOn(stage, SEATS, forPhones(words));
  // The leap draws the air in; it lands, and the strokes are twice as many.
  o.play("longBow", {
    at: m.leaps,
    high: 0,
    slides: 12,
    for: m.lands - m.leaps - 0.03,
  });
  strikes(o, m.lands, -10);
  const alone = barsAt(m.lands, m.held, FASTER, 2);
  ticks(o, alone, 0.25);
  chops(o, alone, { low: -10, from: 0.95, to: 1.1 });
  o.play("horns", [
    { at: timeOf(alone, 0.5), high: 0, for: beatOf(alone) * 0.45, loud: 0.8 },
    { at: timeOf(alone, 1), high: 3, for: beatOf(alone) * 0.9, loud: 0.9 },
    { at: timeOf(alone, 2), high: 2, for: beatOf(alone) * 0.9 },
  ]);
  // Held: all on one note, and the strain climbs behind it, a half step a beat.
  const strains = barsAt(m.held, m.harder, FASTER, 2);
  strikes(o, m.held, -11, 0.85);
  ticks(o, strains, 0.25, 0.8);
  for (const beat of beatsIn(strains, 0.5))
    o.play("shortBow", {
      ...{ at: timeOf(strains, beat), high: -12, for: beatOf(strains) * 0.2 },
      loud: beat % 1 ? 0.6 : 0.95,
    });
  for (const beat of beatsIn(strains))
    o.play("tremble", {
      ...{ at: timeOf(strains, beat), high: -5 + beat },
      ...{ for: beatOf(strains), loud: 0.4 + 0.07 * beat },
    });
  // It gives: the fuse races, and is pinched out.
  const gives = barsAt(m.harder, m.whichOne, FASTER, 1);
  ticks(o, gives, 0.125, 1.1);
  chops(o, gives, { low: -10, from: 1, to: 1.4, climbsEvery: 1 });
  o.roll("kettledrum", -10, m.harder, m.whichOne, [0.2, 0.8]);
  // (Nothing under "Which one?".) Three walls, each a half step higher.
  const walls = [m.heels, m.shoves, m.shovesAgain, m.tooLate];
  walls.slice(0, 3).forEach((at, i) => {
    const between = barsAt(at, walls[i + 1], FASTER, 1);
    strikes(o, at, -17 + i, 0.95 + 0.1 * i, 0.22);
    ticks(o, between, 0.25);
    chops(o, between, { low: -5 + i, from: 0.55, to: 0.8 + 0.1 * i });
  });
  // Mossloth: the clock itself slows down.
  const slow = m.alone - m.tooLate;
  o.play(
    "tick",
    [0.02, 0.36, 0.76].map((k) => ({
      ...{ at: m.tooLate + k * slow, high: 24 - 6 * k, for: 0.05, loud: 1.5 },
    })),
  );
  // Pyranda alone: a heart, and with each "sorry" one more string above it.
  const starts = [m.alone, m.sorry, m.sorryAgain, m.sorryLoud, m.throws],
    stacked = [-12, -5, 0, 3];
  stacked.forEach((high, i) => {
    const from = starts[i],
      bars = barsAt(from, starts[i + 1], FASTER, 1);
    o.play("tremble", {
      ...{ at: from, high, for: m.throws - from, loud: 0.5 + 0.1 * i },
    });
    o.play("bigDrum", { at: from, high: 0, for: 0.5, loud: 0.65 + 0.12 * i });
    o.play("bigDrum", {
      ...{ at: from + beatOf(bars) * 0.5, high: 0, for: 0.4 },
      loud: 0.4 + 0.1 * i,
    });
    if (!i) ticks(o, bars, 0.5, 0.7);
    else
      chops(o, bars, {
        low: -12 + i,
        from: 0.3 + 0.12 * i,
        to: 0.4 + 0.14 * i,
      });
  });
  flight(o, m);
  // The last of the four notes is the blast.
  strikes(o, m.bursts, -9, 1.35, 0.5);
  o.play("horns", { at: m.bursts, high: NOTES[3], for: 0.5, loud: 1.1 });
  o.play("kettledrum", { at: m.bursts, high: -9, for: 1, loud: 1.2 });
  return stage.heard();
}
/** It lets go, and the ground is gone: three bells, strings that climb, and a
 *  drum that comes nearer. */
function flight(o: Orchestra, m: SecondPush) {
  strikes(o, m.throws, -12, 0.9, 0.12);
  const lasts = m.hush - m.throws,
    pace = (m.bursts - m.throws) / KNOCK_RHYTHM[3];
  for (const [high, slides, loud] of [
    [0, 7, 0.9],
    [7, 12, 1.2],
    [12, 19, 1.1],
  ] as const)
    o.play("tremble", { at: m.throws + 0.05, high, slides, for: lasts, loud });
  NOTES.slice(0, 3).forEach((high, i) =>
    o.play("bell", {
      ...{ at: m.throws + KNOCK_RHYTHM[i] * pace, high: high + 24, for: 1.1 },
    }),
  );
  // The fuse, faster and faster, until its ticks are a drum.
  const drums = m.throws + lasts * 0.45;
  o.roll("kettledrum", -12, drums, m.hush, [0.1, 1.1]);
  for (let at = m.throws + 0.24, every = 0.24; at < drums; at += every) {
    o.play("tick", { at, high: 31, for: 0.05, loud: 1.1 });
    every = Math.max(0.055, every * 0.87);
  }
}
