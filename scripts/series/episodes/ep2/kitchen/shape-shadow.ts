/** What is in the air throws a shadow of its own shape, right under it: turned
 *  as it turns, softer and paler the higher it is. The lamps hang over the
 *  bench, so it falls straight down: onto the bench's top, or the floor. */
import { roundAll } from "../../../props/flying-shadow";
import { clamp, mix } from "../../../engine/time";
import { BENCH, BOX } from "../kitchen-map";
import type { Lens, Place } from "./lens";
import { CM, lying, painted, type Surface } from "./surfaces";

/** From the thing's middle, in cm: to the picture's right, up, and toward us. */
type Off = readonly [right: number, up: number, near: number];
/** So high, in units, it is as soft and as pale as it gets. */
const HIGH = 2.6;
const DARK = { low: 0.52, high: 0.16 } as const,
  /** In cm. */
  SOFT = { low: 1.2, high: 15 } as const,
  DENSE = 3;
/** What lies under a place: the bench's top if it is over the bench. */
const groundUnder = ({ x, y, up }: Place) =>
  up >= BENCH.tall &&
  x > BENCH.left &&
  x < BENCH.right &&
  y > BENCH.back &&
  y < BENCH.front
    ? BENCH.tall
    : 0;

/** `outlines`: each closed, one after the other round it. */
export function shapeShadow(
  lens: Lens,
  middle: Place,
  outlines: readonly (readonly Off[])[],
): Surface {
  const ground = groundUnder(middle),
    lowest = Math.min(...outlines.flat().map(([, up]) => up)) / CM,
    high = clamp((middle.up + lowest - ground) / HIGH),
    soft = mix(SOFT.low, SOFT.high, high),
    // (The painting's x is the room's, its y toward the front wall.)
    flat = outlines.map((all) =>
      all.map(([right, , near]): [number, number] =>
        lens.looks === "wall" ? [right, near] : [near, -right],
      ),
    ),
    points = flat.flat(),
    room = soft * 2.5,
    reach = (axis: 0 | 1) => {
      const all = points.map((it) => it[axis]);
      return [Math.min(...all) - room, Math.max(...all) + room] as const;
    },
    [xs, ys] = [reach(0), reach(1)];
  return {
    art: painted(xs[1] - xs[0], ys[1] - ys[0], DENSE, (c) => {
      c.filter = `blur(${soft * DENSE}px)`;
      c.fillStyle = `rgba(44,20,16,${mix(DARK.low, DARK.high, high)})`;
      const path = new Path2D();
      for (const outline of flat) {
        outline.forEach(([x, y], i) =>
          path[i ? "lineTo" : "moveTo"](x - xs[0], y - ys[0]),
        );
        path.closePath();
      }
      c.fill(path);
    }),
    corners: lying(
      [middle.x + xs[0] / CM, middle.x + xs[1] / CM],
      [middle.y + ys[0] / CM, middle.y + ys[1] / CM],
      ground + 0.002,
    ),
  };
}

/** A box about its middle: turned about its upright by `stands`, its lid toward
 *  us by `tilt`, then in the picture by `roll`, in degrees. */
export function boxOutline({
  stands,
  tilt,
  roll,
}: Record<"stands" | "tilt" | "roll", number>): Off[] {
  const [a, b, d] = [stands, tilt, roll].map((deg) => (deg * Math.PI) / 180),
    half = {
      x: (BOX.wide / 2) * CM,
      up: (BOX.tall / 2) * CM,
      y: (BOX.deep / 2) * CM,
    };
  const corners = [-1, 1].flatMap((i) =>
    [-1, 1].flatMap((j) =>
      [-1, 1].map((k): Off => {
        const [x, up, y] = [i * half.x, j * half.up, k * half.y],
          x1 = x * Math.cos(a) + y * Math.sin(a),
          y1 = y * Math.cos(a) - x * Math.sin(a),
          up2 = up * Math.cos(b) - y1 * Math.sin(b),
          y2 = y1 * Math.cos(b) + up * Math.sin(b);
        return [
          x1 * Math.cos(d) + up2 * Math.sin(d),
          up2 * Math.cos(d) - x1 * Math.sin(d),
          y2,
        ];
      }),
    ),
  );
  const low = Math.min(...corners.map(([, up]) => up));
  return roundAll(corners.map(([x, , y]) => [x, y])).map(([x, y]) => [
    x,
    low,
    y,
  ]);
}
