/** Where the forearms of one who hangs on a floor's edge are, as Blender has it
 *  (pose/over_the_sill.py, 4-hangs); drawn by forearms-on-edge.ts. */

/** In rig units: to the side from its holder's middle, and up over the edge as
 *  the picture has it. */
export const SHOULDER = { x: 9, up: -7 } as const,
  ELBOW = { x: 16.6, up: 4.3 } as const,
  CUFF = { x: 14, up: 3.7, wide: 4.9, high: 4.5 } as const,
  MITT = { x: 13, up: 2.75, wide: 3.75, high: 3.55 } as const;
/** Half of the sleeve's width. */
export const SLEEVE = 4.1;
/** As it comes up before it slaps down, its elbow is so much less high. */
const ELBOW_LAGS = 0.3;
/** Where its elbow is over the edge, whether it lies on the floor in front of
 *  that or is behind it yet, and how dark the floor is under it. */
export const atRaised = (raised: number) => ({
  elbowUp: ELBOW.up + Math.min(0, raised) - ELBOW_LAGS * Math.max(0, raised),
  inFront: raised === 0,
  shade: raised < 0 ? 0 : Math.max(0, 1 - raised / 6),
});
