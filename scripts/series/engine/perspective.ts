/**
 * Things with depth in a drawn set: where a spot in the room lands in the
 * drawing, and a flat picture laid on any upright panel, seen from the
 * set's one eye.
 */
import type { Picture } from "./paint";

/**
 * A spot by the back wall's foot: across from the eye's middle, toward us
 * from the wall (less than 0 is behind it), and up from the floor.
 */
export type Spot = readonly [across: number, toward: number, up: number];
export type Point = readonly [x: number, y: number];
/** The set's eye: its point in the drawing, the wall's foot, how far off. */
export interface Eye {
  x: number;
  y: number;
  foot: number;
  far: number;
}
export type See = (spot: Spot) => Point;

export const seenFrom =
  ({ x, y, foot, far }: Eye): See =>
  ([across, toward, up]) => {
    const near = 1 / (1 - toward / far);
    return [x + across * near, y + (foot - up - y) * near];
  };

export function trace(c: CanvasRenderingContext2D, points: readonly Point[]) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
}

/** Small enough that a tile's own slants are as good as true. */
const TILES = { across: 40, down: 8 } as const;
/** Neighboring tiles share a sliver, so that no seam shows. */
const SHARED = 0.35;

/**
 * A picture laid on an upright panel `wide` by `high`: `at` says where its
 * point (from the left, from the top) is. Its edges are the panel's own true
 * lines, never the tiles' ends.
 */
export function layOnPanel(
  c: CanvasRenderingContext2D,
  picture: Picture,
  { wide, high }: { wide: number; high: number },
  at: (left: number, down: number) => Point,
) {
  const denseX = picture.canvas.width / picture.w,
    denseY = picture.canvas.height / picture.h;
  const w = wide / TILES.across,
    h = high / TILES.down;
  c.save();
  trace(c, [at(0, 0), at(wide, 0), at(wide, high), at(0, high)]);
  c.clip();
  for (let i = 0; i < TILES.across * TILES.down; i++) {
    const left = w * (i % TILES.across),
      down = h * Math.floor(i / TILES.across);
    const [x, y] = at(left, down),
      [rightX, rightY] = at(left + w, down),
      [footX, footY] = at(left, down + h);
    c.save();
    c.transform(
      (rightX - x) / w,
      (rightY - y) / w,
      (footX - x) / h,
      (footY - y) / h,
      x,
      y,
    );
    c.drawImage(
      picture.canvas,
      (left - picture.x) * denseX,
      (down - picture.y) * denseY,
      (w + SHARED) * denseX,
      (h + SHARED) * denseY,
      0,
      0,
      w + SHARED,
      h + SHARED,
    );
    c.restore();
  }
  c.restore();
}
