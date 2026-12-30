/** Episode 2's music since the library: its cues, and what stays our own.
 *  Seconds of draft 1. Why each is where it is: docs/series/music-library.md. */
import type { LibraryCue } from "../../../sound/library";

export const LIBRARY_CUES: readonly LibraryCue[] = [
  // The glimpse of the race: two bars, dead before the stamp.
  {
    ...{ theme: "chase", from: 0, to: 3.158, starts: 12.632 },
    levels: [[0, -7]],
  },
  // Cindrake marches out. The tune comes in by itself at 43.8, and stops a
  // beat before "BAKING!"
  {
    ...{ theme: "everyday", from: 33.8, to: 52.3, starts: 6 },
    levels: [
      [33.8, -2.5],
      [43.79, -6],
    ],
  },
  // The first race, strings alone. (This one and the next two: as chosen.)
  {
    ...{ theme: "chase", from: 59.93, to: 68.22, starts: 0 },
    levels: [[59.93, -4]],
  },
  // The second, until "...Which one?"
  {
    ...{ theme: "chase", from: 76.31, to: 82.63, starts: 12.63 },
    levels: [[76.31, -7]],
  },
  // Its end hit falls where the chestnut is highest.
  {
    ...{ theme: "chase", from: 84.6, to: 93.2, starts: 20.92 },
    levels: [[84.6, -7]],
  },
  // After the sniff: light again. A beat falls on the plop (115.9), and it
  // stops on "A MONTH ago!", where the tune would have come in.
  {
    ...{ theme: "everyday", from: 112.9, to: 125.4, starts: 3.5 },
    levels: [[112.9, -2]],
  },
  // "A shady guy": the tune goes sour.
  {
    ...{ theme: "everyday", from: 132.13, to: 138.1, starts: 24, sinks: 1.5 },
    levels: [[132.13, -9]],
  },
];

/** Our own pieces that still play, and how much louder than in draft 1 (dB). */
export const OWN_PIECES: Readonly<Record<string, number>> = {
  "on-tiptoe": 6.5,
  "slow-fall": 0,
  "ink-tune": 6,
  "box-tune": 5,
  suspense: 0,
  "tune-ends": 0,
};
/** "...Yes." is bare: the tiptoe stops on the cut before it. */
export const TIPTOE_ENDS = 22.17;
