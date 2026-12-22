// Where Tidelotl's gills grow from its head in each view, and the dent each
// one sits in on the skin.
import { wash, type Ctx } from "../kit/brush";
import { tone } from "../kit/color";
import type { Materials } from "./palette";

/** Root on the head, the way it points (degrees, clockwise from right), its length, and whether it is before the head. */
type Place = [x: number, y: number, way: number, long: number, front: boolean];
/** Per view: the three on the right of the picture, then on its left. */
export const GILLS: [Place[], Place[]][] = [
  mirrored([
    [72, -38, -47, 1, false],
    [84, -6, -12, 1, false],
    [80, 24, 20, 0.96, false],
  ]),
  [
    [
      [60, -48, -60, 0.92, false],
      [78, -20, -26, 0.86, false],
      [82, 8, 6, 0.74, false],
    ],
    [
      [-60, -34, -138, 1.04, true],
      [-72, -6, -168, 1.06, true],
      [-66, 20, 166, 0.98, true],
    ],
  ],
  [
    [[-14, -60, -98, 0.8, false]],
    [
      [-34, -34, -128, 1.04, true],
      [-45, -6, -163, 1.08, true],
      [-39, 20, 169, 0.98, true],
    ],
  ],
  [
    [
      [52, -36, -50, 1, true],
      [62, -6, -14, 1, true],
      [56, 22, 18, 0.94, true],
    ],
    [
      [-62, -42, -126, 0.96, false],
      [-80, -14, -158, 0.96, false],
      [-78, 14, 172, 0.86, false],
    ],
  ],
  mirrored([
    [66, -36, -46, 1, true],
    [78, -6, -13, 1, true],
    [72, 22, 19, 0.96, true],
  ]),
];
function mirrored(right: Place[]): [Place[], Place[]] {
  return [
    right,
    right.map(([x, y, way, long, front]) => [-x, y, 180 - way, long, front]),
  ];
}

/** The skin sinks and darkens where a gill comes out of it, facing us. */
export function paintDents(ctx: Ctx, view: number, m: Materials) {
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  for (const [x, y, , , front] of GILLS[view].flat())
    if (front)
      wash(
        ctx,
        x,
        y + 1,
        17,
        16,
        tone(m.skin, 0, 0.62),
        tone(m.skin, 0, 0),
        0,
        0.4,
      );
  ctx.restore();
}
