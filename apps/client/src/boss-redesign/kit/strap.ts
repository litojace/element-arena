// A flat strip that bends and twists any way in space: a paper ribbon, a
// sash. It is laid point by point, the nearest point showing, so it folds
// over itself and shows its other face as it should. Slow to paint, like
// kit/solid.ts: ship its page as a picture.
import { canvas2d } from "../../app/canvas2d";
import type { Ctx } from "./brush";
import type { Rgb } from "./color";
import { add, unit, vec, type Vec, type View } from "./view";

/** A place along the strip: its middle, and from there to its edge. */
export interface Rung {
  at: Vec;
  half: Vec;
}
/** A point of the strip the view shows. */
export interface StrapSkin {
  /** How far along it, 0..1, and across it, -1..1. */
  s: number;
  u: number;
  /** Half its width there. */
  w: number;
  light: number;
  /** Which of its faces we see. */
  face: 1 | -1;
}
const FINE = 3;
/** Points laid for every fine pixel, so none is missed where it leans at us. */
const DENSE = 1.7;

const between = (a: Vec, b: Vec, t: number) =>
  vec(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t);
const cross = (a: Vec, b: Vec) =>
  vec(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const long = (v: Vec) => Math.hypot(v.x, v.y, v.z);

/** Paint the strip; a point the material gives nothing for is cut away. */
export function paintStrap(
  ctx: Ctx,
  rungs: Rung[],
  view: View,
  material: (at: StrapSkin) => Rgb | null,
) {
  const { a, e, f } = ctx.getTransform(),
    { width, height } = ctx.canvas,
    [w, h] = [width * FINE, height * FINE],
    scale = a * FINE;
  const depth = new Float32Array(w * h).fill(-Infinity);
  const art = document.createElement("canvas");
  art.width = w;
  art.height = h;
  const own = canvas2d(art, "a boss's ribbon"),
    image = own.createImageData(w, h),
    last = rungs.length - 1;
  for (let i = 0; i < last; i++) {
    const [p, q] = [rungs[i], rungs[i + 1]],
      along = add(q.at, p.at, -1),
      steps = Math.ceil(
        (long(along) + long(add(q.half, p.half, -1))) * scale * DENSE,
      );
    for (let j = 0; j < steps; j++) {
      const t = j / steps,
        middle = between(p.at, q.at, t),
        half = between(p.half, q.half, t),
        n = unit(cross(half, along)),
        face = view.turn(n).z >= 0 ? 1 : -1,
        light = view.light(vec(n.x * face, n.y * face, n.z * face)),
        across = Math.ceil(long(half) * 2 * scale * DENSE);
      for (let k = 0; k <= across; k++) {
        const u = (k / across) * 2 - 1,
          seen = view.at(add(middle, half, u)),
          x = Math.floor((seen.x * a + e) * FINE),
          y = Math.floor((seen.y * a + f) * FINE),
          o = y * w + x;
        if (x < 0 || y < 0 || x >= w || y >= h || seen.z <= depth[o]) continue;
        const color = material({
          s: (i + t) / last,
          u,
          w: long(half),
          light,
          face,
        });
        if (!color) continue;
        depth[o] = seen.z;
        image.data.set([color[0], color[1], color[2], 255], o * 4);
      }
    }
  }
  own.putImageData(image, 0, 0);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(art, 0, 0, width, height);
  ctx.restore();
}
