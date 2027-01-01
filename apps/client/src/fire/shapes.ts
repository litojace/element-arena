// What the sheets of fire hold, by whose fire it is: how large each piece is
// painted. The painter (scripts/fire/paint/) and the game both read it.

/**
 * Whose fire it is. Cindrake's is thick as lava (`molten`), Pyranda's short and
 * crackling (`coals`), Duskveil's slow and thin (`ghost`), Lumiwick's soft
 * (`candle`).
 */
export type Burns = "molten" | "coals" | "ghost" | "candle";
/** Px, and texels at one a px: half its width, about its height; then how many
 * crests or tongues it has, and what it is rolled from. */
export type FireShape = readonly [
  half: number,
  tall: number,
  peaks: number,
  seed: number,
];
interface Shapes {
  /** The low fire that never stops, and what rises out of it. */
  run: FireShape;
  clumps: readonly [FireShape, FireShape];
  /** One flame on its own. */
  lick: FireShape;
  /** Whether many together get a dark edge. */
  edged: boolean;
  /** Pictures a second of its loop. */
  rate: number;
}
export const SHAPES: Record<Burns, Shapes> = {
  molten: {
    run: [60, 27, 3.4, 3],
    clumps: [
      [42, 74, 1.5, 1],
      [36, 80, 1.1, 8],
    ],
    lick: [21, 80, 0.8, 4],
    edged: true,
    rate: 13,
  },
  coals: {
    run: [60, 22, 6, 3],
    clumps: [
      [42, 52, 2.6, 2],
      [30, 60, 1.7, 9],
    ],
    lick: [19, 66, 1.2, 5],
    edged: true,
    rate: 18,
  },
  ghost: {
    run: [54, 24, 6, 3],
    clumps: [
      [27, 84, 3, 3],
      [20, 92, 2, 11],
    ],
    lick: [12, 84, 1, 6],
    edged: true,
    rate: 10,
  },
  candle: {
    run: [60, 28, 5, 5],
    clumps: [
      [38, 74, 4, 1],
      [26, 82, 3, 12],
    ],
    lick: [15, 82, 1, 4],
    edged: false,
    rate: 11,
  },
};
/** Pictures in a flame's loop, and in the slow one of coals on the floor. */
export const BEATS = 10,
  BED_BEATS = 5;
/** Fire that streams back from what flies: how far its round head reaches from
 * its foot, and how far its longest tongue streams (px). */
export const TAIL = { head: 17, long: 78 };
/** Fire that winds up round a funnel: half the width it is painted at and, of
 * that, what is fire all the way up (its licks reach past it), and how long
 * until it repeats (px); a little of it is painted over at both ends. */
export const WOUND = { half: 40, solid: 32, lap: 200, over: 2 };
/** A breath of fire seen from above, blown up the picture from its foot: how far
 * it goes, and how far to each side (radians). */
export const BREATH = { reach: 200, spread: 0.72 };
/** How far the coals on the floor reach (px). */
export const BED = 106;
