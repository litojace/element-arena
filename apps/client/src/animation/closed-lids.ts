/** What a rig's eyes need for a lid to close over them. */
interface Eyes {
  texture: { key: string };
  scaleY: number;
  setTexture(key: string): unknown;
}
/** An eye closed to this much of its height is shown as a lid. */
export const LID_DOWN = 0.45;

/**
 * A blink with a clean lid. Squashing a big glossy eye flat folds its ring,
 * pupil and lights into a ragged dark bar; so once it is nearly shut, the
 * happy eyes' smooth arc is shown instead, turned over into a lowered lid.
 * Every rig has loaded that picture already (`arc`), so a blink makes and
 * draws nothing more. `full` is the open eye's height.
 */
export function closeLids(eyes: Eyes, arc: string, full: number) {
  if (eyes.scaleY <= 0 || eyes.scaleY >= full * LID_DOWN) return;
  if (eyes.texture.key !== arc) eyes.setTexture(arc);
  eyes.scaleY = -full;
}
