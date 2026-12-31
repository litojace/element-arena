/**
 * A trail's ground laid over the foot of what rises behind it, in whatever
 * each stretch is laid with (zones.ts), from there down to the picture's.
 */
import {
  fbm,
  grain,
  trace,
  type Ctx,
  type RGB,
} from "../../../comic/scenery/paint/brush";
import { TRAIL_H } from "./trail-frame";

/** Lay it as far as `x1`, its far edge wandering about `back`. */
export function layGround(
  c: Ctx,
  back: number,
  x1: number,
  colourAt: (x: number, y: number) => RGB,
) {
  const rim: [number, number][] = [];
  for (let x = 0; x <= x1; x += 6)
    rim.push([x, back + (fbm(x / 70, 4, 821, 3) - 0.5) * 18]);
  trace(c, [...rim, [x1, back], [x1, TRAIL_H], [0, TRAIL_H]]);
  grain(
    c,
    { x: 0, y: back - 12, w: x1, h: TRAIL_H - back + 12 },
    1.5,
    (x, y) => [...colourAt(x, y), 255],
  );
}
