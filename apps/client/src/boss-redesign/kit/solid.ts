// A body lit pixel by pixel: its masses run together as one smooth solid,
// and a material says what color each point of its surface is. For skin that
// shows what lies in it: speckles, a pale belly, light off the water. It is
// slow to paint, so its page should ship as a picture (kit/shipped.ts).
import { canvas2d } from "../../app/canvas2d";
import { inside, type Ctx } from "./brush";
import { clamp, rgb, smooth, type Paint, type Ramp, type Rgb } from "./color";
import { outlineOf, type Mass } from "./mass";
import { vec, unit, type Vec, type View } from "./view";

/** A point of the surface the view shows. */
export interface Skin {
  /** Where it is on the body, and which way it faces there. */
  p: Vec;
  n: Vec;
  /** Which way it faces on screen: x across, y up, z at us. */
  seen: Vec;
  /** How lit it is: 0 shade, 1 full light. */
  light: number;
}
export type Material<Color extends Paint = Rgb> = (at: Skin) => Color;

/** How closely the solid follows each mass where two meet (kit/mass.ts). */
const TIGHT = 9;
/** Its own edge fades out from the surface to this depth: about a pixel. */
const EDGE = 0.72;

/** How deep in the solid a point is (1 on its surface), and the way out. */
export function depthAt(masses: Mass[], p: Vec): { depth: number; out: Vec } {
  let sum = 0;
  const out = vec(0, 0, 0);
  for (const { at, size } of masses) {
    const x = (p.x - at.x) / size.x,
      y = (p.y - at.y) / size.y,
      z = (p.z - at.z) / size.z,
      r2 = Math.max(1e-6, x * x + y * y + z * z),
      strong = Math.pow(r2, -TIGHT / 2);
    sum += strong;
    out.x += ((strong / r2) * x) / size.x;
    out.y += ((strong / r2) * y) / size.y;
    out.z += ((strong / r2) * z) / size.z;
  }
  return { depth: sum, out: unit(out) };
}
/** The way from a screen point into the body, in body space. */
export function raysOf(view: View) {
  const right = vec(view.turn(vec(1, 0, 0)).x, 0, view.turn(vec(0, 0, 1)).x),
    rows = [vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1)].map((a) => view.turn(a));
  const up = vec(rows[0].y, rows[1].y, rows[2].y),
    near = vec(rows[0].z, rows[1].z, rows[2].z);
  return {
    near,
    at: (x: number, y: number, z: number) =>
      vec(
        right.x * x - up.x * y + near.x * z,
        -up.y * y + near.y * z,
        right.z * x - up.z * y + near.z * z,
      ),
  };
}
/** Nearer to us than any of the masses. */
const clearOf = (masses: Mass[], view: View) =>
  Math.max(
    ...masses.map(
      ({ at, size }) =>
        Math.abs(view.at(at).z) + Math.max(size.x, size.y, size.z),
    ),
  );
/** The surface as a view shows it at a screen point: the nearest, or the closest it comes. */
export const surfaceAt = (masses: Mass[], view: View, x: number, y: number) =>
  surfaceOn(masses, raysOf(view), clearOf(masses, view), x, y);
function surfaceOn(
  masses: Mass[],
  rays: ReturnType<typeof raysOf>,
  far: number,
  x: number,
  y: number,
) {
  const STEPS = 28,
    step = (far * 2) / STEPS;
  let best = { z: 0, depth: -1 },
    z = far,
    found = false;
  for (let i = 0; i <= STEPS; i++, z -= step) {
    const { depth } = depthAt(masses, rays.at(x, y, z));
    if (depth > best.depth) best = { z, depth };
    if (depth >= 1) {
      found = true;
      break;
    }
  }
  if (found) {
    let [inner, outer] = [z, z + step];
    for (let i = 0; i < 12; i++) {
      const mid = (inner + outer) / 2;
      if (depthAt(masses, rays.at(x, y, mid)).depth >= 1) inner = mid;
      else outer = mid;
    }
    best.z = inner;
  }
  const p = rays.at(x, y, best.z);
  return { p, n: depthAt(masses, p).out, depth: found ? 1 : best.depth };
}

/**
 * Paint the solid as a view shows it, inside its smooth outline; or with its
 * `own` edge, where many small masses (a ruffle) would leave gaps under that.
 */
export function paintSolid(
  ctx: Ctx,
  masses: Mass[],
  view: View,
  material: Material<Paint>,
  own = false,
) {
  const { a, e, f } = ctx.getTransform(),
    { width: w, height: h } = ctx.canvas;
  const art = document.createElement("canvas");
  art.width = w;
  art.height = h;
  const lit = canvas2d(art, "a boss's lit body"),
    image = lit.createImageData(w, h),
    shape = outlineOf(masses, view),
    rays = raysOf(view),
    far = clearOf(masses, view);
  lit.setTransform(1, 0, 0, 1, 0, 0);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = (i + 0.5 - e) / a,
        y = (j + 0.5 - f) / a;
      if (!near(lit, shape, x, y, 2.5 / a)) continue;
      const { p, n, depth } = surfaceOn(masses, rays, far, x, y),
        color = material({ p, n, seen: view.turn(n), light: view.light(n) }),
        o = (j * w + i) * 4;
      image.data[o] = color[0];
      image.data[o + 1] = color[1];
      image.data[o + 2] = color[2];
      image.data[o + 3] =
        255 * (color[3] ?? 1) * (own ? smooth(EDGE, 1, depth) : 1);
    }
  lit.putImageData(image, 0, 0);
  const lay = () => {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(art, 0, 0);
    ctx.restore();
  };
  if (own) lay();
  else inside(ctx, shape, lay);
}
/** In the shape, or within a hair of its edge (which is drawn half over). */
const near = (ctx: Ctx, shape: Path2D, x: number, y: number, r: number) =>
  ctx.isPointInPath(shape, x, y) ||
  ctx.isPointInPath(shape, x - r, y) ||
  ctx.isPointInPath(shape, x + r, y) ||
  ctx.isPointInPath(shape, x, y - r) ||
  ctx.isPointInPath(shape, x, y + r);

/** A material's tones as numbers: 0 deep shade, 1 full light. */
export function tones(ramp: Ramp) {
  const at = ramp.map(rgb);
  return (light: number): Rgb => {
    const t = clamp(light) * (at.length - 1),
      i = Math.min(at.length - 2, Math.floor(t));
    return blend(at[i], at[i + 1], t - i);
  };
}
export const blend = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
/** Light added on top: never past white. */
export const lit = (a: Rgb, b: Rgb, t: number): Rgb => [
  Math.min(255, a[0] + b[0] * t),
  Math.min(255, a[1] + b[1] * t),
  Math.min(255, a[2] + b[2] * t),
];
