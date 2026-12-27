import type Phaser from "phaser";

/**
 * Where something that comes out of the sky over `y` starts: just past the
 * top of the picture, and at least 160 over it. A tall window shows more court
 * over a mark than a phone does; with no camera it is 640 over it.
 */
export const viewTop = (scene: Phaser.Scene, y: number) => {
  const top = scene.cameras?.main?.worldView?.y;
  return Math.min(
    y - 160,
    Number.isFinite(top) ? (top as number) - 40 : y - 640,
  );
};
