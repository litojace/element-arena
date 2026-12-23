import type Phaser from "phaser";

/**
 * Round the corners of every line a menu stage's 2D canvas strokes. A canvas
 * runs a sharp corner's edge on into a long spike, which a match (WebGL)
 * never draws: the tip of Trail's End's broken shell stuck out 14 units of
 * ink and was cut at the Lobby canvas's edge. The catalogue's thumbnails
 * round theirs the same way (skins/fx-canvas.ts).
 *
 * Set again before each frame, since resizing a canvas resets its context.
 */
export function roundStrokeCorners(scene: Phaser.Scene) {
  const { game } = scene,
    round = () => {
      const context = game.context;
      if (context && "lineJoin" in context) context.lineJoin = "round";
    };
  // Phaser.Renderer.Events.PRE_RENDER, once the canvas is cleared.
  game.renderer.on("prerender", round);
}
