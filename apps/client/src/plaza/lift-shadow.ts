/**
 * Takes a still thing's shadow off the ground again. The ground has the
 * shadows of plaza-still-shadows.ts baked in, so a picture that leaves the
 * thing out (the Photo Spot's own camera) has to light its ground up too.
 */
import { PLAZA_SHADOW_ALPHA } from "../hub-art/ground-shadow";
import { canvas2d } from "../app/canvas2d";
import type { StillShadow } from "./plaza-still-shadows";

/** Pixels to a world px: the rim is soft, so few will do. */
const FINE = 2;
/** Room round the shadow for its rim (world px). */
const ROOM = 6;

/** How much of the ground's light a baked shadow takes `dx`, `dy` from its
 *  middle (0 to 1): `oval_shade` in scripts/plaza-blender/cutting.py. */
export function shadeAt(s: StillShadow, dx: number, dy: number) {
  const inside = (1 - Math.hypot(dx / s.rx, dy / s.ry)) * Math.min(s.rx, s.ry),
    t = Math.max(0, Math.min(1, inside / s.soft + 0.5));
  return PLAZA_SHADOW_ALPHA * (s.deep ?? 1) * t * t * (3 - 2 * t);
}

/** The shadow in greys: as light as it is dark on the ground. */
function greys(s: StillShadow, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w * FINE;
  c.height = h * FINE;
  const g = canvas2d(c, "a lifted Plaza shadow"),
    img = g.createImageData(c.width, c.height);
  for (let y = 0, i = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++, i += 4) {
      const dx = (x + 0.5) / FINE - w / 2,
        dy = (y + 0.5) / FINE - h / 2;
      img.data.fill(Math.round(shadeAt(s, dx, dy) * 255), i, i + 3);
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return c;
}

/** Draw right over the ground, before anything stands on it. */
export function liftShadow(g: CanvasRenderingContext2D, s: StillShadow) {
  const w = Math.ceil(2 * (s.rx + ROOM)),
    h = Math.ceil(2 * (s.ry + ROOM));
  g.save();
  // The ground was multiplied by 1 − shade; "color-dodge" divides by it.
  g.globalCompositeOperation = "color-dodge";
  g.drawImage(greys(s, w, h), s.x - w / 2, s.y - h / 2, w, h);
  g.restore();
}
