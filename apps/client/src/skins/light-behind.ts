import type Phaser from "phaser";
import { drawsTriangles, glow } from "./auras/aura-kit";
import type { CanvasGraphics } from "./fx-canvas";

type G = Phaser.GameObjects.Graphics;

/**
 * A round of light behind a fighter that fades to nothing at `r`, never a flat
 * disc with an edge (seen on a dark loss). It costs what the disc did: on a 2D
 * canvas (the menus' stages, the Plaza) one fill with a gradient, in a match
 * ten triangles where Phaser cut the disc into about a hundred.
 */
export function lightBehind(
  g: G,
  at: { x: number; y: number },
  r: number,
  color: number,
  alpha: number,
) {
  const canvas = g as G & Partial<Pick<CanvasGraphics, "softCircle">>;
  if (!drawsTriangles(g) && canvas.softCircle)
    canvas.softCircle(at.x, at.y, r, color, alpha);
  else glow(g, at, r, color, alpha);
}
