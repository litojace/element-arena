/** The cooking show, shots 13 to 20, and the two pushes to the oven, 24 to 27
 *  and 30 to 37, as cues for a score: every moment of the picture it is written to, on the film's clock. */
import type { MusicCue } from "../../../engine/scene";
import { fromDb } from "../../../sound/dsp";
import type {
  FirstPush,
  Kitchen,
  SecondPush,
} from "../../../sound/score/marks";
import { takeOf } from "../../../engine/speech";
import { linesIn } from "../film/lines";
import type { Moment } from "../plan/sounds";
import { theShot, timedShots } from "../plan/timed";

const SHOTS = timedShots();
const timeOf = ([shot, seconds]: Moment) => theShot(shot, SHOTS).at + seconds;
/** Seconds after a line's first word. */
function afterWord(shot: number, line: number, seconds: number) {
  const it = theShot(shot, SHOTS);
  return it.at + linesIn(it)[line].at + seconds;
}
const onTheClock = <Name extends string>(
  moments: Readonly<Record<Name, Moment>>,
) =>
  Object.fromEntries(
    Object.entries<Moment>(moments).map(([name, at]) => [name, timeOf(at)]),
  ) as Record<Name, number>;

/** Every phrase that is spoken, on the film's clock. */
const WORDS = SHOTS.flatMap((shot) =>
  linesIn(shot).flatMap((line) =>
    takeOf(line).phrases.map(([from, to]) => ({
      from: shot.at + line.at + from,
      to: shot.at + line.at + to,
    })),
  ),
);
/** No sound at all before a bang, in seconds. */
const BREATH = 0.25;

const kitchen: Kitchen = onTheClock({
  enters: [13, 0.8],
  shouts: [14, 0],
  delivers: [15, 0],
  points: [16, 0],
  setsDown: [17, 0],
  counts: [18, 0],
  oven: [18, 1.2],
  um: [19, 0],
  baking: [20, 0],
  // (Just before "BAKING!" is over.)
  dead: [20, 3.05],
});
const firstPush: FirstPush = onTheClock({
  grabs: [24, 0.12],
  lunges: [25, 0],
  answers: [25.5, 0],
  backsAway: [26, 0],
  caught: [27, 0.54],
  leaves: [27, 1.1],
  hits: [27, 1.5],
  hush: [27, 1.9],
  bursts: [27, 2.2],
});
const blast = timeOf([37, 0.04]);
const secondPush: SecondPush = {
  ...onTheClock({
    leaps: [30, 0],
    lands: [30, 0.45],
    held: [31, 0.56],
    whichOne: [32, 0],
    heels: [33, 0.1],
    shoves: [33, 0.9],
    shovesAgain: [33, 1.75],
    tooLate: [34, 0],
    alone: [35, 0],
  }),
  // "Stop the box!", and it has seen enough (motions/pushing.ts).
  harder: afterWord(31, 0, 1.6 + 0.86),
  sorry: afterWord(35, 0, 0),
  sorryAgain: afterWord(35, 0, 0.99),
  sorryLoud: afterWord(35, 0, 1.82),
  // The nut leaves its paw (motions/chase.ts).
  throws: afterWord(35, 0, 2.12),
  hush: blast - BREATH,
  bursts: blast,
};
/** Beside the other pieces that are played "under": these are what the scene
 *  runs on. */
const LOUD = fromDb(2),
  /** So that the race has somewhere to go. */
  KIND = fromDb(-4);
/** How long the last hit rings before the cue is over. */
const RINGS = 0.75;
export type Direction = "caper" | "fuse";
export const kitchenAs = (direction: Direction): MusicCue => ({
  ...{ piece: `${direction}-kitchen`, marks: kitchen, words: WORDS },
  ...{ stops: true, loud: KIND },
  ...{ from: kitchen.enters - 0.02, to: kitchen.dead + RINGS },
});
export const pushesAs = (direction: Direction): MusicCue[] => [
  {
    ...{
      piece: `${direction}-first-push`,
      marks: firstPush,
      words: WORDS,
      stops: true,
      loud: LOUD,
    },
    ...{ from: timeOf([24, 0]), to: firstPush.bursts + RINGS },
  },
  {
    ...{
      piece: `${direction}-second-push`,
      marks: secondPush,
      words: WORDS,
      stops: true,
      loud: LOUD,
    },
    ...{ from: timeOf([30, 0]), to: secondPush.bursts + RINGS },
  },
];
