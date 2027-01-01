/** Episode 2's music since the library: its cues, and what stays our own.
 *  Seconds of the film. Why each is where it is: docs/series/music-library.md. */
import { semitones } from "../../../sound/dsp";
import type { LibraryCue } from "../../../sound/library";

export const LIBRARY_CUES: readonly LibraryCue[] = [
  // The glimpse of the race: two bars, dead before the stamp.
  {
    ...{ theme: "chase", from: 0, to: 3.158, starts: 12.632 },
    levels: [[0, -7.8]],
  },
  // On tiptoe, the plain figure alone: in after the shop bell, on the cut. It
  // breathes under "Last one's it", and goes out with the lamps (12.7).
  {
    ...{ theme: "sneaking", from: 6.27, to: 12.53, starts: 0.615 },
    levels: [[0, 5]],
  },
  // Nothing under "What happens when it gets to zero?" Then it dares again,
  // between two lines, and stops on the cut to "...Yes."
  {
    ...{ theme: "sneaking", from: 18.42, to: 22.17, starts: 15.62 },
    levels: [[0, 5]],
  },
  // Cindrake marches out. The tune comes in by itself at 43.9, and stops a
  // beat before "BAKING!"
  {
    ...{ theme: "everyday", from: 33.9, to: 51.4, starts: 6 },
    levels: [
      [0, -2.5],
      [9.49, -8.3],
      [11.49, -6],
    ],
  },
  // The first race, strings alone. Lower once nobody speaks: the bolt and the
  // sack are the loud ones there.
  {
    ...{ theme: "chase", from: 58.93, to: 66.825, starts: 0 },
    levels: [
      [0, -6.3],
      [4.737, -7.7],
    ],
  },
  // The second, until "...Which one?"
  {
    ...{ theme: "chase", from: 74.81, to: 80.73, starts: 12.63 },
    levels: [[0, -9.7]],
  },
  // Its end hit falls where the chestnut is highest.
  {
    ...{ theme: "chase", from: 82.6, to: 91.2, starts: 20.92 },
    levels: [
      [0, -10],
      [7.105, -7],
    ],
  },
  // After the sniff: light again. A beat falls on the plop (114.57), and it
  // stops on "A MONTH ago!", where the tune would have come in.
  {
    ...{ theme: "everyday", from: 109.57, to: 124.07, starts: 1.5 },
    levels: [[0, -2]],
  },
  // "A shady guy": the tune goes sour.
  {
    ...{ theme: "everyday", from: 130, to: 136.27, starts: 24, sinks: 1.5 },
    levels: [[0, -9.5]],
  },
];

/** How the dread plays here: three half steps down (the theme is in G minor,
 *  the series' tune in E minor), and without the lows, which pluck every
 *  second, like a clock. */
const DREAD = { theme: "dread", tuned: -3, above: 480 } as const;
/** It is there so long before the ink tune's first note, in seconds. */
const BEFORE_INK_S = 1.3;
/** Under the ink tune: one high violin, out of nothing, already held where it
 *  comes in. It stays below the tune's first two notes, on a phone too (which
 *  plays only their overtones), falls a half step, C to B, as the third one
 *  sounds, and is fullest as the first lamp goes. Each lamp then takes more
 *  than a third of what is left; the last one dips twice, and it with it: then
 *  nothing. */
export const dreadUnder = (inkStarts: number): LibraryCue => ({
  ...{ ...DREAD, from: inkStarts - BEFORE_INK_S, to: inkStarts + 5.9 },
  ...{ starts: 17.1, levels: [[0, 4.2]] },
  swells: [
    [0, 0],
    [0.85, 0.22],
    [3.6, 0.25],
    [4.6, 1],
    [4.92, 1],
    [5.32, 0.4],
    [5.57, 0.4],
    [5.92, 0.22],
    [5.97, 0.22],
    [6.37, 0.13],
    [6.55, 0.13],
    [6.75, 0.05],
    [6.95, 0.1],
    [7.2, 0],
  ],
});

/** Where in the theme its violin falls a half step, and then swells by itself
 *  to its loudest. */
const FALLS_AT = 36.2,
  FULLEST_AT = 37.62;
/** Under the eye: from the last lamp on, almost nothing; it falls as the eye
 *  opens and swells until the picture freezes, `cut`. There it is on B, from
 *  which the signature's E is one step home. */
export const dreadUnderEye = (cut: number): LibraryCue => {
  const speed = semitones(DREAD.tuned),
    lasts = 2.25;
  return {
    ...{ ...DREAD, from: cut - lasts, to: cut },
    ...{ starts: FULLEST_AT - lasts * speed, levels: [[0, 4.2]] },
    swells: [
      [0, 0],
      [0.5, 0.25],
      [lasts - 0.1, 1],
    ],
  };
};
/** When its fall comes, in the film's seconds. */
export const eyeFallAt = (cut: number) =>
  cut - (FULLEST_AT - FALLS_AT) / semitones(DREAD.tuned);

/** Our own pieces that still play, and how much louder than in draft 1 (dB). */
export const OWN_PIECES: Readonly<Record<string, number>> = {
  "slow-fall": 0,
  "ink-tune": 4.2,
  "box-tune": 5,
  "tune-ends": 0,
};
/** Effects that say again what the music says, or fall on one another: how
 *  much lower they are (dB), by the second they start at. */
export const THINNER: readonly {
  kind: string;
  from: number;
  to: number;
  db: number;
}[] = [
  // Plucks of wood on every step: the figure is those steps.
  { kind: "tiptoe-plucks", from: 6, to: 8, db: -Infinity },
  // The ears' whistle, in between the two lamps that go out.
  { kind: "slide-down", from: 12, to: 14, db: -Infinity },
  // Steps that go on under four phrases.
  { kind: "steps", from: 16.9, to: 17, db: -4 },
  { kind: "steps", from: 18.3, to: 18.4, db: -8 },
];
