// Where Tidelotl's gills grow from its head in each view, and the collar
// of skin each one grows out of.
import { wash, type Ctx } from "../kit/brush";
import { tone } from "../kit/color";
import { DEG } from "../kit/view";
import { LIP } from "./gill";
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

/** Is it in the collar of a gill that faces us, where the skin is plain? */
export const byGill = (view: number, x: number, y: number) =>
  GILLS[view]
    .flat()
    .some(([gx, gy, , , front]) => front && Math.hypot(gx - x, gy - y) < 25);

/** The crease under a lip that opens along +x: thin at both its ends, which show past the gill. */
function crease(): Path2D {
  const p = new Path2D(),
    end = 50 * DEG,
    { x, r } = LIP;
  p.arc(x, 0, r, -end, end);
  // Back along a fuller curve through the same two ends.
  p.quadraticCurveTo(
    x + r * 1.54,
    0,
    x + r * Math.cos(end),
    -r * Math.sin(end),
  );
  return p;
}
/**
 * Where each gill grows out of the skin facing us: the skin rises to a lip
 * that the gill comes out from under, lit from above, with a crease along
 * its edge, and lies in the gill's shadow beyond. A blush melting into the
 * skin read as a smudge, a whole ring as a socket, and a root laid over the
 * skin as a finger stuck on.
 */
export function paintCollars(ctx: Ctx, view: number, m: Materials) {
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  for (const [x, y, way, , front] of GILLS[view].flat()) {
    if (!front) continue;
    const [c, s] = [Math.cos(way * DEG), Math.sin(way * DEG)];
    // Its shadow falls on the skin it lies over.
    ctx.save();
    ctx.translate(x + c * 15, y + s * 15 + 8);
    ctx.rotate(way * DEG);
    wash(ctx, 0, 0, 27, 12, tone(m.skin, 0, 0.5), tone(m.skin, 0, 0), 0, 0.2);
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(way * DEG);
    // The lip: no edge where it leaves the skin behind, only light along it
    // above and shade below, whichever way the gill points.
    const below = c < 0 ? -1 : 1,
      along = (dy: number, rx: number, ry: number, level: number, k: number) =>
        wash(
          ctx,
          LIP.x + LIP.r - 6.4,
          dy * below,
          rx,
          ry,
          tone(m.skin, level, k),
          tone(m.skin, level, 0),
          0,
          0.25,
        );
    along(0, 13, 15, 0.55, 0.8);
    along(7, 7, 8, 0.2, 0.55);
    along(-4, 5.5, 9, 0.98, 0.75);
    ctx.fillStyle = m.line;
    ctx.fill(crease());
    ctx.restore();
  }
  ctx.restore();
}
