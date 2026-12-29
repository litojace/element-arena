/** An eye that looks up a tower from below: straight lines run together
 *  overhead. In cm; x to the right, up from the wall's foot, z away from us. */
import { FRAME } from "../../../engine/camera";

const EYE = 313,
  /** Tipped back this far, and how strong the lens is, in pixels. */
  TIPPED = (12 * Math.PI) / 180,
  STRENGTH = 1050,
  /** Where straight ahead of the lens falls in the picture. */
  MIDDLE = { x: FRAME.width / 2, y: 1195 };
const COS = Math.cos(TIPPED),
  SIN = Math.sin(TIPPED);

export interface Seen {
  x: number;
  y: number;
  /** Pixels a cm there. */
  size: number;
}
export function seenFromBelow(x: number, up: number, z: number): Seen {
  const rise = up - EYE,
    far = rise * SIN + z * COS,
    size = STRENGTH / far;
  return {
    x: MIDDLE.x + x * size,
    y: MIDDLE.y - (rise * COS - z * SIN) * size,
    size,
  };
}
/** How high on a wall at `z` the picture's row `y` is. */
export function upAt(y: number, z: number) {
  const k = (MIDDLE.y - y) / STRENGTH;
  return EYE + (z * (SIN + k * COS)) / (COS - k * SIN);
}
/** An upright rectangle that faces us, as a path. */
export function uprightPath(
  [x0, x1]: readonly [number, number],
  [foot, top]: readonly [number, number],
  z: number,
) {
  const path = new Path2D();
  for (const [x, up] of [
    [x0, top],
    [x1, top],
    [x1, foot],
    [x0, foot],
  ]) {
    const at = seenFromBelow(x, up, z);
    path.lineTo(at.x, at.y);
  }
  path.closePath();
  return path;
}
/** A flat painting of a wall whose foot is on the ground, `cm` its size, stood
 *  up at `z` in the rows `from` to `to`. */
export function standWall(
  c: CanvasRenderingContext2D,
  art: HTMLCanvasElement,
  { left, wide, high }: { left: number; wide: number; high: number },
  z: number,
  [from, to]: readonly [number, number],
) {
  const dense = art.height / high;
  for (let y = from; y < to; y++) {
    const low = upAt(y + 1, z),
      tall = upAt(y, z) - low;
    if (low < 0 || low + tall > high) continue;
    const { x, size } = seenFromBelow(left, upAt(y + 0.5, z), z);
    c.drawImage(
      art,
      ...([0, (high - low - tall) * dense, art.width, tall * dense] as const),
      ...([x, y, wide * size, 1.6] as const),
    );
  }
}
