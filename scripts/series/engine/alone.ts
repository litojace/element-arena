/**
 * A figure, or one part of it, drawn alone and large on the empty canvas, and
 * its colors asked for by the place's spots: for the checks that look at how a
 * picture is made (measure-order.ts, measure-build.ts).
 */
import type { Point } from "./arms";
import { FRAME } from "./camera";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

/** Points of the canvas a rig unit. */
const FINE = 10;
/** How far off a color may be that is still the same one. */
export const SAME_COLOR = 30;
/** How far from its middle line a limb is looked at, as a share of half. */
export const ACROSS = [-0.55, 0, 0.55] as const;
/** The color at one of the place's spots; none past the canvas. */
export type Look = (spot: Point) => Uint8ClampedArray | undefined;
/** Spots along that line of joints, from `from` of the first stretch on. */
export function along(joints: readonly Point[], half: number, from: number) {
  const spots: Point[] = [];
  joints.slice(1).forEach((b, i) => {
    const a = joints[i],
      x = b.x - a.x,
      y = b.y - a.y,
      long = Math.hypot(x, y) || 1;
    for (let k = i ? 0 : from; k <= 1; k += 0.125)
      for (const side of ACROSS)
        spots.push({
          x: a.x + x * k - (y / long) * side * half,
          y: a.y + y * k + (x / long) * side * half,
        });
  });
  return spots;
}
/** Whether one is what shows at a spot where both have paint. */
export function liesOver(one: Look, spot: Point, other: Look, whole: Look) {
  const [its, own, now] = [one(spot), other(spot), whole(spot)];
  if (!its || !own || !now || its[3] < 250 || own[3] < 250) return false;
  const near = (a: Uint8ClampedArray) =>
    now.every((value, i) => Math.abs(value - a[i]) <= SAME_COLOR);
  return near(its) && !near(own);
}
export function distance(p: Point, a: Point, b: Point) {
  const x = b.x - a.x,
    y = b.y - a.y,
    k = ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1),
    on = Math.min(1, Math.max(0, k));
  return Math.hypot(p.x - a.x - x * on, p.y - a.y - y * on);
}

export const rgbOf = (hex: string) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
export const isNear = (
  a: Uint8ClampedArray,
  b: ArrayLike<number>,
  by: number,
) => [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= by);
/** What a `draw` leaves on an empty canvas, asked for by the place's spots. */
export function paintsAlone({ c, sizeOf }: Studio) {
  const { width, height } = c.canvas;
  return (p: Placed, draw: () => void): Look => {
    const k = FINE / sizeOf(p),
      left = FRAME.width / 2 - p.x * k,
      top = FRAME.height / 2 - (p.y - p.tall * 0.2) * k;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, width, height);
    c.setTransform(k, 0, 0, k, left, top);
    draw();
    const { data } = c.getImageData(0, 0, width, height);
    return ({ x, y }: Point) => {
      const px = Math.round(x * k + left),
        py = Math.round(y * k + top);
      if (px < 0 || py < 0 || px >= width || py >= height) return undefined;
      return data.subarray((py * width + px) * 4, (py * width + px) * 4 + 4);
    };
  };
}
