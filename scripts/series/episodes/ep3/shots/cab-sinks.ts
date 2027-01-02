/** How far the glass cab has sunk, in units, from shot 55 to the end: only
 *  ever down from one shot to the next (tests/unit/series-ep3-cab.test.ts). */
export const CAB_SUNK = {
  /** Shot 55: the doors shut and it starts. */
  leaves: { from: 0, to: 0.09 },
  /** Shots 57 to 59, far off behind Coilemur: the three in it are out of
   *  sight. */
  beyond: { from: 1.6, to: 2.4 },
  /** Shots 60 and 62: all of it below the roof's edge. Or the three in it, their faces
   *  to us, would see who comes out from under the tank. */
  farOff: { from: 2.6, to: 2.6 },
} as const;
