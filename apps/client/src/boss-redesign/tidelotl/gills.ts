// Where Tidelotl's gills grow from its head in each view, and the collar
// of skin each one grows out of.
import { wash, type Ctx } from "../kit/brush";
import { tone } from "../kit/color";
import { DEG } from "../kit/view";
import type { Materials } from "./palette";

/** A color at a share of its strength. */
type Fill = (share: number) => string;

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

/** Is it in the collar of a gill that faces us, where the skin is plain? */
export const byGill = (view: number, x: number, y: number) =>
  GILLS[view]
    .flat()
    .some(([gx, gy, , , front]) => front && Math.hypot(gx - x, gy - y) < 25);

/** How far the skin rises round a gill's root. */
const COLLAR = 14.5;
/**
 * Where each gill grows out of the skin facing us: the skin swells
 * softly, blushes with the gill's own coral, and lies in its shadow beyond.
 * No edge or ring: it showed as a socket.
 */
export function paintCollars(ctx: Ctx, view: number, m: Materials) {
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  for (const [x, y, way, , front] of GILLS[view].flat()) {
    if (!front) continue;
    const [c, s] = [Math.cos(way * DEG), Math.sin(way * DEG)],
      r = COLLAR,
      spot = (dx: number, dy: number, rx: number, ry: number, paint: Fill) =>
        wash(ctx, x + dx, y + dy, rx, ry, paint(1), paint(0), 0, 0.3);
    // Its shadow falls on the skin it lies over.
    ctx.save();
    ctx.translate(x + c * 15, y + s * 15 + 8);
    ctx.rotate(way * DEG);
    wash(ctx, 0, 0, 27, 12, tone(m.skin, 0, 0.5), tone(m.skin, 0, 0), 0, 0.2);
    ctx.restore();
    spot(0, 2, r + 7, r + 7, (k) => tone(m.skin, 0.12, 0.5 * k));
    spot(0, 0, r + 1, r + 1, (k) => tone(m.skin, 0.62, 0.85 * k));
    spot(c * 8, s * 8, r + 3, r + 3, (k) => tone(m.coral, 0.5, 0.42 * k));
  }
  ctx.restore();
}
