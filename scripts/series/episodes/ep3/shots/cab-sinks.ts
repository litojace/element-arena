/** How far the glass cab has sunk, in units, from shot 55 to the end: only
 *  ever down from one shot to the next (tests/unit/series-ep3-cab.test.ts). */
export const CAB_SUNK = {
  /** Shot 55: the doors shut and it starts. */
  leaves: { from: 0, to: 0.09 },
  /** Shots 57 to 59, far off behind Coilemur: the three in it are out of
   *  sight. */
  beyond: { from: 1.6, to: 2.4 },
  /** Shot 60: all of it below the roof's edge. Or the three in it, their faces
   *  to us, would see who comes out from under the tank. */
  farOff: { from: 2.6, to: 2.6 },
  /** Shot 61: our eye has gone down beside it, the 7 going by. */
  close: { from: 3.27, to: 3.43 },
  /** Shot 62: the whole roof stands still. */
  atRest: { from: 5, to: 5 },
} as const;
