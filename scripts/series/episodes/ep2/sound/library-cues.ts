/** Episode 2's music since the library: its cues, and what stays our own.
 *  Seconds of draft 1. Why each is where it is: docs/series/music-library.md. */
import type { LibraryCue } from "../../../sound/library";

export const LIBRARY_CUES: readonly LibraryCue[] = [
  // The glimpse of the race: two bars, dead before the stamp.
  {
    ...{ theme: "chase", from: 0, to: 3.158, starts: 12.632 },
    levels: [[0, -7]],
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
  // Cindrake marches out. The tune comes in by itself at 43.8, and stops a
  // beat before "BAKING!"
  {
    ...{ theme: "everyday", from: 33.8, to: 52.3, starts: 6 },
    levels: [
      [0, -2.5],
      [9.99, -6],
    ],
  },
  // The first race, strings alone. (This one and the next two: as chosen.)
  {
    ...{ theme: "chase", from: 59.93, to: 68.22, starts: 0 },
    levels: [[0, -4]],
  },
  // The second, until "...Which one?"
  {
    ...{ theme: "chase", from: 76.31, to: 82.63, starts: 12.63 },
    levels: [[0, -7]],
  },
  // Its end hit falls where the chestnut is highest.
  {
    ...{ theme: "chase", from: 84.6, to: 93.2, starts: 20.92 },
    levels: [[0, -7]],
  },
  // After the sniff: light again. A beat falls on the plop (115.9), and it
  // stops on "A MONTH ago!", where the tune would have come in.
  {
    ...{ theme: "everyday", from: 112.9, to: 125.4, starts: 3.5 },
    levels: [[0, -2]],
  },
  // "A shady guy": the tune goes sour.
  {
    ...{ theme: "everyday", from: 132.13, to: 138.1, starts: 24, sinks: 1.5 },
    levels: [[0, -9]],
  },
];

/** Under the ink tune, from its first note on: one high violin, out of nothing.
 *  It holds C while the tune's four notes pass, and falls to B by itself when
 *  the third lamp has taken the tune. The last lamp dips twice, and it with
 *  it: then nothing. (Three half steps down: the theme is in G minor, the
 *  tune in E minor. Without the lows: they pluck every second, like a clock.) */
export const dreadUnder = (inkStarts: number): LibraryCue => ({
  ...{ theme: "dread", from: inkStarts, to: inkStarts + 5.9, starts: 16 },
  ...{ tuned: -3, above: 480, levels: [[0, 6]] },
  swells: [
    [0, 0],
    [1.6, 1],
    [5.25, 1],
    [5.45, 0.35],
    [5.65, 0.8],
    [5.9, 0],
  ],
});

/** Our own pieces that still play, and how much louder than in draft 1 (dB). */
export const OWN_PIECES: Readonly<Record<string, number>> = {
  "slow-fall": 0,
  "ink-tune": 6,
  "box-tune": 5,
  suspense: 0,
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
