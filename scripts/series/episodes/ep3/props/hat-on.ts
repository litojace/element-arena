/** The birthday hat on Voltkit's head from the front, one size in every shot,
 *  its brim sunk into the fur. */
import { newCanvas, put, type Picture } from "../../../engine/paint";
import { RIG_TALL } from "../../../engine/studio";
import { CM } from "../../ep2/kitchen/surfaces";
import type { DrawsOn } from "../cast/roof-actors";
import { onItsHead } from "./on-sheet";

const SITS = { x: 5, up: 25.5, size: 0.56, turn: 14 } as const;
/** Locks of fur before the brim: where, half as wide, and how high. */
const LOCKS = [
  [-12, 2.6, 3.2],
  [-6.5, 2.4, 2.4],
  [-1, 2.8, 3.4],
  [5, 2.4, 2.2],
  [11, 2.6, 3],
] as const;

function sinkIn(hat: Picture): Picture {
  const dense = hat.canvas.width / hat.w,
    { canvas, c } = newCanvas(hat.canvas.width, hat.canvas.height);
  c.scale(dense, dense);
  c.translate(-hat.x, -hat.y);
  // Its shade on the fur, close under the brim.
  const shade = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, "rgba(58, 24, 6, .62)");
  shade.addColorStop(0.62, "rgba(58, 24, 6, .4)");
  shade.addColorStop(1, "rgba(58, 24, 6, 0)");
  c.save();
  c.translate(1, 5);
  c.scale(21, 6);
  c.fillStyle = shade;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
  put(c, hat);
  c.globalCompositeOperation = "destination-out";
  for (const [x, wide, high] of LOCKS) {
    c.beginPath();
    c.moveTo(x - wide, 9);
    c.quadraticCurveTo(x - wide * 0.4, 5, x + 0.8, 4.6 - high);
    c.quadraticCurveTo(x + wide * 0.7, 5, x + wide, 9);
    c.fill();
  }
  return { ...hat, canvas };
}
/** Off its head, as large as on it: in cm, for the roof. */
export function asWorn({ canvas, x, y, w, h }: Picture): Picture {
  const k = (SITS.size * CM) / RIG_TALL;
  return { canvas, x: x * k, y: y * k, w: w * k, h: h * k };
}
/** As Voltkit puts it back on itself, crumpled, from shot 53 to the end. */
export const BACK_ON = { x: 4, turn: 20 } as const;
export const hatOn = (
  hat: Picture,
  where: { x?: number; up?: number; turn?: number } = {},
) => {
  const it = { ...SITS, ...where },
    draw = onItsHead(sinkIn(hat), it);
  if (it.up === SITS.up) worn.add(draw);
  return draw;
};
/** Those that sit on a head, not on their way to it (check-rests.mts). */
const worn = new WeakSet<DrawsOn>();
export const isWornHat = (draw: DrawsOn) => worn.has(draw);
