/**
 * Light laid on a finished painting, behind what stands in front of it: the
 * runnels and the ring of light on the hall's floor pass behind its stones.
 */
import type { Ctx } from "../../../../comic/scenery/paint/brush";

function sheetLike(c: Ctx) {
  const canvas = document.createElement("canvas");
  canvas.width = c.canvas.width;
  canvas.height = c.canvas.height;
  const g = canvas.getContext("2d");
  if (!g)
    throw new Error(
      `trail: no 2D context for a ${canvas.width}×${canvas.height} sheet`,
    );
  return g;
}

/** Paint `light` on `c`, then lay back over it, as they were, the things
 *  `inFront` paints. */
export function behind(c: Ctx, inFront: (c: Ctx) => void, light: () => void) {
  const front = sheetLike(c);
  front.setTransform(c.getTransform());
  inFront(front);
  // Their shapes, filled with the painting as it is now.
  front.setTransform(1, 0, 0, 1, 0, 0);
  front.globalCompositeOperation = "source-in";
  front.drawImage(c.canvas, 0, 0);
  light();
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(front.canvas, 0, 0);
  c.restore();
  front.canvas.width = front.canvas.height = 0;
}
