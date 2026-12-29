/** How far the glass cab has sunk, in units, from shot 55 to the end: only
 *  ever down from one shot to the next (tests/unit/series-ep3-cab.test.ts). */
export const CAB_SUNK = {
  /** Shot 55: the doors shut and it starts. */
  leaves: { from: 0, to: 0.09 },
  /** Shot 60: far behind the pipe, and still. */
  farOff: { from: 0.09, to: 0.09 },
  /** Shot 61: close, the 7 going down, whole to the end: a little lower and
   *  the roof's edge hides its foot. */
  close: { from: 0.09, to: 0.155 },
  /** Shot 62: the whole roof stands still. */
  atRest: { from: 0.16, to: 0.16 },
} as const;
