import type Phaser from "phaser";

/**
 * Whether a Graphics layer has anything on it since it was last cleared
 * (Phaser keeps a layer's drawing as a list of commands until then). A
 * style set alone counts: a frame that set one meant to draw.
 */
export const drewOn = (layer: Phaser.GameObjects.Graphics) =>
  layer.commandBuffer.length > 0;
