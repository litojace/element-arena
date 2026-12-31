import type Phaser from "phaser";

/**
 * World pixels round the screen that still count as in view: the camera's
 * view is last frame's, and it glides, shakes and pushes in.
 */
const MARGIN = 120;

/**
 * Whether anything between these edges (world px) can be on the screen, for
 * long effects that roll off it: what nobody sees needs no drawing. Yes when
 * the camera has no view yet.
 */
export function inView(
  scene: Phaser.Scene,
  left: number,
  top: number,
  right: number,
  bottom: number,
) {
  const view = scene.cameras?.main?.worldView;
  if (!view || !(view.width > 0)) return true;
  return (
    right > view.x - MARGIN &&
    left < view.x + view.width + MARGIN &&
    bottom > view.y - MARGIN &&
    top < view.y + view.height + MARGIN
  );
}
