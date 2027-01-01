/**
 * The hill Inkwell Gardens climbs, seen from the water: where a place on it
 * lands in the picture, and the cobbles of its paths.
 */
import { FRAME } from "../vale-frame";
import { hash01 } from "./brush";

const { w: W } = FRAME;

/** The line the ground would rise to if the hill went on for ever. */
const RISE = 96;
/** How fast it falls away from that line toward the eye. */
const DEEP = 566;

/** Ground at (x, z), `h` up from it: x across, z 1 at the quay, more = farther. */
export const at = (x: number, z: number, h = 0): [number, number] => [
  W / 2 + x / z,
  RISE + DEEP / z - h / z,
];

/** The x that shows at `part` of the picture's width, at depth z. */
export const across = (part: number, z: number) => (part - 0.5) * W * z;

/** Cobbles: rounded stones set close, by the nearest of jittered points. */
export function cobbleAt(
  x: number,
  y: number,
  size: number,
): { edge: number; id: number } {
  const gx = Math.floor(x / size),
    gy = Math.floor(y / size);
  let a = 9,
    b = 9,
    id = 0;
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      const cx = gx + i + 0.5 + (hash01(gx + i, gy + j) - 0.5) * 0.62,
        cy = gy + j + 0.5 + (hash01(gy + j + 90, gx + i) - 0.5) * 0.62;
      const d = Math.hypot(x / size - cx, y / size - cy);
      if (d < a) {
        b = a;
        a = d;
        id = hash01(gx + i + 7, gy + j + 3);
      } else if (d < b) b = d;
    }
  return { edge: b - a, id };
}
