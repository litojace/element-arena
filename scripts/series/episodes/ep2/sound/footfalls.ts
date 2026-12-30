/**
 * When a running paw really lands, in seconds of the sound: measured on the
 * picture's own way of going (film/moves.ts, `walks`), where each foot comes
 * down on its next print. They are uneven, since one who runs gathers speed;
 * a new run is measured again, never set to a beat.
 */
import type { Part } from "./made-of";

const LANDS = {
  // From 0.62 of 13.
  "Cindrake's quick little steps": [0.01, 0.18, 0.33, 0.45, 0.54, 0.64],
  // From 0.4 of 24.
  "Cindrake is off with the box: soft paws": [0.2, 0.45, 0.64, 0.79, 0.9],
  // From the start of 25: 1.42 units in 0.66 s, 14 rig units a step.
  "Voltkit runs after it: soft paws": [
    ...[0.07, 0.15, 0.22, 0.3, 0.37, 0.44, 0.52, 0.59],
  ],
  "Cindrake runs on: soft paws": [0.1, 0.61, 1, 1.3],
  // From 0.3 of 26, and from 2.4 of 43.
  "Pyranda backs away: soft paws": [0.07, 0.44, 0.79],
  "Cindrake is up and off: soft paws": [0.14, 0.28],
} as const;
/** Feet nobody sees, or too far off to tell: as uneven as somebody walking. */
const UNSEEN = {
  "steps on cobbles, three pairs": [0.02, 0.13, 0.31, 0.42, 0.66, 0.72, 0.93],
  "one pair of steps stops": [0.03, 0.33, 0.6, 0.93, 1.33],
  "one pair of steps goes on": [
    ...[0.05, 0.44, 0.78, 1.17, 1.51, 1.92, 2.27, 2.66, 3.01, 3.42],
  ],
} as const;
/** No two as loud: the far foot is softer, and each a little otherwise. */
const LOUD = [0, -3.4, -0.8, -4.6, -1.6, -2.7] as const;

export const FOOTFALLS: Readonly<Record<string, readonly Part[]>> =
  Object.fromEntries([
    ...Object.entries(UNSEEN).map(([what, lands]) => [
      what,
      [{ kind: "steps", lands }],
    ]),
    ...Object.entries(LANDS).map(([what, times]) => [
      what,
      times.map((at, i) => ({
        ...{ kind: "soft-paw", at, db: LOUD[i % LOUD.length] },
      })),
    ]),
  ]);
