// Paints a solid on a canvas as a view shows it, pixel by pixel.
import { canvas2d } from "../../app/canvas2d";
import type { Ctx } from "../kit/brush";
import type { Paint } from "../kit/color";
import { vec, type Vec, type View } from "../kit/view";
import { outOf, type Field } from "./field";

export interface Hit {
  /** On the body, and the way out there. */
  p: Vec;
  n: Vec;
  /** The way out on screen: x across, y up, z at us. */
  seen: Vec;
  /** The way to us. */
  near: Vec;
  /** Where it shows, in units. */
  x: number;
  y: number;
}
export interface Showing {
  /** How much of it shows at a point of its surface. */
  shows?: (hit: Hit) => number;
  /** Over how many units its slope is felt: wider smooths fine joints. */
  feel?: number;
}
/**
 * The way from a screen point into the body, in body space: the view's own
 * turn undone. (kit/solid.ts leaves out how a bowed head's level tips.)
 */
export function raysOf(view: View) {
  const [i, j, k] = [vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1)].map((a) =>
      view.turn(a),
    ),
    near = vec(i.z, j.z, k.z);
  return {
    near,
    at: (x: number, y: number, z: number) =>
      vec(
        i.x * x - i.y * y + near.x * z,
        j.x * x - j.y * y + near.y * z,
        k.x * x - k.y * y + near.z * z,
      ),
  };
}
const FAR = 190,
  STEPS = 110;

export function paintField(
  ctx: Ctx,
  field: Field,
  view: View,
  shade: (hit: Hit) => Paint,
  { shows = () => 1, feel }: Showing = {},
) {
  const { a, e, f } = ctx.getTransform(),
    { width: w, height: h } = ctx.canvas,
    art = document.createElement("canvas");
  art.width = w;
  art.height = h;
  const own = canvas2d(art, "a boss's marched solid"),
    image = own.createImageData(w, h),
    rays = raysOf(view),
    { near } = rays;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = (i + 0.5 - e) / a,
        y = (j + 0.5 - f) / a,
        from = rays.at(x, y, FAR);
      let z = 0,
        best = 1e9,
        at = 0;
      for (let s = 0; s < STEPS && z < FAR * 2; s++) {
        const d = field(
          from.x - near.x * z,
          from.y - near.y * z,
          from.z - near.z * z,
        );
        if (d < best) {
          best = d;
          at = z;
        }
        if (d < 0.003) break;
        z += d * 0.9;
      }
      // The edge fades over one pixel.
      const cover = Math.max(0, Math.min(1, 1 - best * a));
      if (!cover) continue;
      const p = {
          x: from.x - near.x * at,
          y: from.y - near.y * at,
          z: from.z - near.z * at,
        },
        n = outOf(field, p.x, p.y, p.z, feel),
        hit = { p, n, seen: view.turn(n), near, x, y },
        seen = cover * shows(hit);
      if (!seen) continue;
      const c = shade(hit),
        o = (j * w + i) * 4;
      image.data[o] = c[0];
      image.data[o + 1] = c[1];
      image.data[o + 2] = c[2];
      image.data[o + 3] = 255 * seen * (c[3] ?? 1);
    }
  own.putImageData(image, 0, 0);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(art, 0, 0);
  ctx.restore();
}
