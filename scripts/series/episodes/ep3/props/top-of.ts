/** Only the top of a thing painted once, so much of it (0 to 1), standing where
 *  all of it stood: the rest is behind an edge yet. */
import { newCanvas, type Picture } from "../../../engine/paint";

export function topOf({ canvas, x, y, w, h }: Picture, part: number): Picture {
  const { canvas: top, c } = newCanvas(
      canvas.width,
      Math.max(1, canvas.height * part),
    ),
    tall = (h * top.height) / canvas.height;
  c.drawImage(canvas, 0, 0);
  return { canvas: top, x, y: y + h - tall, w, h: tall };
}
