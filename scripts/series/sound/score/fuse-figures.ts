/** What the fuse is made of, in the kitchen as in the race: its seats, the low
 *  strings' three, three and two, the stick, the heart, and what strikes. */
import type { Stretch } from "../../engine/scene";
import { beatOf, beatsIn, timeOf, type Bars } from "./beats";
import type { ForPhones, Orchestra, Seats } from "./orchestra";
import { roomFrom } from "./overtones";

export const SEATS: Seats = {
  tick: { pan: 0.45, db: -13 },
  bigDrum: { pan: 0, db: -9 },
  kettledrum: { pan: 0.15, db: -8 },
  shortBow: { pan: -0.3, db: -4 },
  lowPluck: { pan: -0.3, db: 1 },
  highPluck: { pan: 0.4, db: -4 },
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
  lowPluck: 0,
};
export const forPhones = (words: readonly Stretch[]): ForPhones => ({
  db: OVERTONES,
  room: roomFrom(words),
});
/** Eight strokes as three, three and two. */
export const LEANS = [1, 0.4, 0.5, 0.95, 0.4, 0.5, 0.9, 0.55] as const;
/** What the low strings chop over their note: the half step that rubs. */
export const RUBS = [0, 0, 0, 1, 0, 0, 7, 0] as const;

interface Chops {
  low: number;
  /** From so loud to so loud. */
  from: number;
  to: number;
  /** A half step up every so many strokes. */
  climbsEvery?: number;
  /** Bowed in the race, plucked in the kitchen. */
  who?: "shortBow" | "lowPluck";
  /** A stroke every so many beats; four a beat if it says nothing. */
  every?: number;
  /** Which stroke of the figure it goes on with. */
  starts?: number;
}
/** The low strings' figure. */
export function chops(
  o: Orchestra,
  bars: Bars,
  {
    low,
    from,
    to,
    climbsEvery,
    who = "shortBow",
    every = 0.25,
    starts = 0,
  }: Chops,
) {
  const strokes = beatsIn(bars, every);
  strokes.forEach((beat, i) =>
    o.play(who, {
      at: timeOf(bars, beat),
      high:
        low +
        RUBS[(starts + i) % RUBS.length] +
        (climbsEvery ? Math.floor(i / climbsEvery) : 0),
      for: beatOf(bars) * every * (who === "shortBow" ? 0.52 : 0.95),
      loud:
        LEANS[(starts + i) % LEANS.length] *
        (from + ((to - from) * i) / strokes.length),
    }),
  );
}
/** The clock: high, dry and small, never wood that is hollow, or it is taken
 *  for the box. */
export function ticks(o: Orchestra, bars: Bars, every: number, loud = 1) {
  o.play(
    "tick",
    beatsIn(bars, every).map((beat) => ({
      ...{ at: timeOf(bars, beat), high: beat % 1 ? 43 : 40, for: 0.05 },
      loud: loud * (beat % 1 ? 0.55 : 1),
    })),
  );
}
/** Dum-dum, once in two beats. */
export const heart = (o: Orchestra, bars: Bars, loud = 1) =>
  o.play(
    "bigDrum",
    beatsIn(bars, 2).flatMap((beat) => [
      { at: timeOf(bars, beat), high: 0, for: 0.5, loud },
      { at: timeOf(bars, beat + 0.5), high: 0, for: 0.4, loud: 0.6 * loud },
    ]),
  );
/** Something hits: deep drum, low brass, and the horns' open fifth over it. */
export function strikes(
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
