import type Phaser from "phaser";

/**
 * Where something that comes out of the sky over `y` starts: just past the
 * top of the picture, and between 160 and 640 over it.
 */
export const viewTop = (scene: Phaser.Scene, y: number) => {
  const top = scene.cameras?.main?.worldView?.y;
  return Math.min(
    y - 160,
    Math.max(y - 640, Number.isFinite(top) ? (top as number) - 40 : -Infinity),
  );
};
