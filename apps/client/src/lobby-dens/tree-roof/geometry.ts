/**
 * The eye the painted ceilings are seen from (docs/lobby-dens.md, "The
 * ceilings"): the floor's own. The floor's boards run to (800, 369), so the
 * ceilings' do too.
 *
 * A point is (X, h, z): X across from the middle, h above the eye, both in
 * drawing units at the back wall, and z how far it is, 1 at the wall and
 * less toward us. Everything that runs toward us points at the eye's point.
 */
export const EYE = { x: 800, y: 369 } as const;
export type Point = [number, number];
/** Where (X, h, z) lands in the drawing. */
export const at = (X: number, h: number, z: number): Point => [
  EYE.x + X / z,
  EYE.y - h / z,
];
