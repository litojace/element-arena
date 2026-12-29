/** The wall of flour that rolls over the picture from the left, the sack's side:
 *  a high front of round puffs, white behind it. */
import { FRAME } from "../../../engine/camera";
import { clamp } from "../../../engine/time";
import { paintPuffs } from "./puffs";
import { once } from "../once";

const puffs = once(() =>
  paintPuffs({ shade: "231,212,203", lit: "255,254,250", firm: 0.3 }, 33),
);
const ROWS = 9,
  PUFF = 330;
/** `k`: from out of the picture, 0, to over all of it, 1. */
export function drawFlourWall(
  c: CanvasRenderingContext2D,
  k: number,
  t: number,
) {
  if (k <= 0) return;
  const front = -PUFF + (FRAME.width + 2.4 * PUFF) * clamp(k) ** 1.15;
  c.save();
  c.fillStyle = "#faf9f8";
  c.fillRect(0, 0, Math.max(0, front - PUFF * 0.7), FRAME.height);
  for (let layer = 2; layer >= 0; layer--)
    for (let row = 0; row < ROWS; row++) {
      const y = ((row + 0.5 * (layer % 2)) / (ROWS - 1)) * FRAME.height,
        // (It leads near the bench, and hangs back over it.)
        leads =
          150 * Math.sin((y / FRAME.height) * Math.PI) +
          60 * Math.sin(row * 2.3),
        r = PUFF * (0.85 + 0.25 * Math.sin(row * 1.7 + layer)),
        art = puffs()[(row + layer) % puffs().length];
      c.save();
      c.translate(
        front + leads - layer * PUFF * 0.42,
        y + 18 * Math.sin(t * 9 + row),
      );
      c.rotate(0.12 * Math.sin(t * 6 + row));
      c.drawImage(art, -r, -r, 2 * r, 2 * r);
      c.restore();
    }
  c.restore();
}
