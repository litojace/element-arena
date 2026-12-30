/**
 * When a running paw really lands, in seconds of the sound: measured on the
 * picture's own way of going (film/moves.ts, `walks`), where each foot comes
 * down on its next print. They are uneven, since one who runs gathers speed;
 * a new run is measured again, never set to a beat.
 */
import type { Part } from "./made-of";

const LANDS = {
  // From 0.35 of 24.
  "Cindrake is off with the box: soft paws": [0.11, 0.36, 0.58, 0.79, 0.95],
  "Voltkit runs after it: soft paws": [0, 0.28, 0.54, 0.77, 0.96, 1.1],
  "Cindrake runs on: soft paws": [0.1, 0.61, 1, 1.3],
  "Pyranda's paws, off to the right": [0.02, 0.26],
} as const;
/** No two as loud: the far foot is softer, and each a little otherwise. */
const LOUD = [0, -3.4, -0.8, -4.6, -1.6, -2.7] as const;

export const FOOTFALLS: Readonly<Record<string, readonly Part[]>> =
  Object.fromEntries(
    Object.entries(LANDS).map(([what, times]) => [
      what,
      times.map((at, i) => ({
        ...{ kind: "soft-paw", at, db: LOUD[i % LOUD.length] },
      })),
    ]),
  );
