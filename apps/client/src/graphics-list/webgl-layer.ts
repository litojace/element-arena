import type Phaser from "phaser";

/** Phaser.WEBGL: Phaser itself loads later (phaser-runtime.ts). */
const WEBGL = 2;
/**
 * Whether WebGL draws this layer: only then does our renderer
 * (graphics-render.ts) read its list. The menus' stages are games of their
 * own on the same page, drawn by Phaser's Canvas renderer, and a destroyed
 * layer has no game left.
 */
export const drawnByWebgl = (g: Phaser.GameObjects.Graphics) =>
  g.scene?.sys?.game?.renderer?.type === WEBGL;
