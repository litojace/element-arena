/** The players by name, each in its seat: a score says who plays what, when. */
import { block, bigDrum, brush, kettledrum, tick } from "./drums";
import { hertz, type Note } from "./notes";
import { overtonesOf } from "./overtones";
import type { Seat, Stage } from "./stage";
import { bowed, LONG, plucked, SHORT, trembled } from "./strings";
import { brass, reed } from "./winds";
import { envelope, fromDb, RATE, sound } from "../dsp";

type Plays = (note: Note, seed: number) => Float32Array;
/** The series' small bell (tune.ts), for one note alone. */
const bell: Plays = ({ high, for: rings, loud = 1 }) => {
  const hz = hertz(high);
  return sound(
    rings,
    (t) =>
      0.3 *
      loud *
      (Math.sin(2 * Math.PI * hz * t) * Math.exp(-t * 3.2) +
        Math.sin(2 * Math.PI * hz * 2.76 * t) * Math.exp(-t * 9) * 0.35) *
      envelope(t, rings, 0.004, 0.2),
  );
};
/** What each has as its own sound, before anybody turns it up or down. */
const PLAYERS = {
  lowPluck: (it, seed) => plucked(it, { rings: 0.55, bright: 0.45 }, seed),
  highPluck: (it, seed) => plucked(it, { rings: 0.3, bright: 0.6 }, seed),
  reed,
  shortBow: (it, seed) => bowed(it, SHORT, seed),
  longBow: (it, seed) => bowed(it, LONG, seed),
  tremble: (it, seed) => trembled(it, 0.35, 1, seed),
  tuba: (it, seed) => brass(it, { bright: 0.28 }, seed),
  horns: (it, seed) => brass(it, { bright: 0.55 }, seed),
  hornsSwell: (it, seed) => brass(it, { bright: 0.8, swells: 0.7 }, seed),
  kettledrum,
  bigDrum,
  block,
  tick,
  brush,
  bell,
} as const satisfies Record<string, Plays>;
export type Player = keyof typeof PLAYERS;
export type Seats = Readonly<Partial<Record<Player, Seat>>>;

/** Whose low notes get overtones for a phone's speaker: how loud, in dB beside
 *  the low note; and how much room there is for them at a moment, 0 to 1. */
export interface ForPhones {
  db: Readonly<Partial<Record<Player, number>>>;
  room: (t: number) => number;
}
function withOvertones(
  low: Float32Array,
  at: number,
  db: number,
  room: ForPhones["room"],
) {
  const loud = fromDb(db),
    over = overtonesOf(low);
  return low.map((v, i) => v + loud * room(at + i / RATE) * over[i]);
}

/** An orchestra of those who have a seat. */
export function orchestraOn(stage: Stage, seats: Seats, phones?: ForPhones) {
  let seed = 1;
  function play(who: Player, notes: Note | readonly Note[]) {
    const seat = seats[who];
    if (!seat) throw new Error(`The ${who} has no seat in this score`);
    const over = phones?.db[who];
    for (const note of Array.isArray(notes) ? notes : [notes as Note]) {
      const played = PLAYERS[who](note, (seed += 7));
      stage.play(
        phones && over !== undefined
          ? withOvertones(played, note.at, over, phones.room)
          : played,
        note.at,
        seat,
      );
    }
  }
  return {
    play,
    /** Several at once, one short chord. */
    together: (
      who: Player,
      at: number,
      highs: readonly number[],
      lasts: number,
      loud = 1,
    ) =>
      play(
        who,
        highs.map((high) => ({ at, high, for: lasts, loud })),
      ),
    /** Many quick strokes that grow. */
    roll(
      who: Player,
      high: number,
      from: number,
      to: number,
      [first, last]: readonly [number, number],
      every = 0.058,
    ) {
      const count = Math.max(1, Math.round((to - from) / every));
      play(
        who,
        Array.from({ length: count }, (_, i) => ({
          ...{ at: from + (i * (to - from)) / count, high, for: 0.22 },
          loud: first + (last - first) * (i / count) ** 1.5,
        })),
      );
    },
  };
}
export type Orchestra = ReturnType<typeof orchestraOn>;
