// Something long and round that bends any way in space: a trunk, a cap's
// cone, a braided brim. It is a row of balls along a curve, lit pixel by
// pixel, the nearest ball showing, so it folds over itself and comes at us
// as it should. Slow to paint, like kit/solid.ts: ship its page as a picture.
import { canvas2d } from "../../app/canvas2d";
import type { Ctx } from "./brush";
import type { Paint } from "./color";
import { add, unit, vec, type Vec, type View } from "./view";

/** Every pixel is the middle of this many each way: smooth edges. */
const FINE = 2;

export interface Ball {
  at: Vec;
  r: number;
}
/** A point of its surface the view shows. */
export interface TubeSkin {
  /** How far along the curve, 0..1, and how far round it (radians). */
  s: number;
  around: number;
  /** Where it is, which way it faces, and which way it faces on screen. */
  p: Vec;
  n: Vec;
  seen: Vec;
  /** How lit it is: 0 shade, 1 full light. */
  light: number;
  /** Its radius there. */
  r: number;
}
export interface Tube {
  balls: Ball[];
  material(at: TubeSkin): Paint;
}

/** A smooth curve through the balls given, cut into many. */
export function curveOf(through: Ball[], steps = 70, closed = false): Ball[] {
  const n = through.length,
    spans = closed ? n : n - 1,
    pick = (i: number) =>
      closed
        ? through[((i % n) + n) % n]
        : through[Math.max(0, Math.min(n - 1, i))];
  const blend = (a: number, b: number, c: number, d: number, t: number) =>
    0.5 *
    (2 * b +
      (c - a) * t +
      (2 * a - 5 * b + 4 * c - d) * t * t +
      (3 * b - a - 3 * c + d) * t ** 3);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const u = (i / steps) * spans,
      k = Math.min(spans - 1, Math.floor(u)),
      t = u - k,
      [a, b, c, d] = [pick(k - 1), pick(k), pick(k + 1), pick(k + 2)],
      on = (f: (q: Ball) => number) => blend(f(a), f(b), f(c), f(d), t);
    return {
      at: vec(
        on((q) => q.at.x),
        on((q) => q.at.y),
        on((q) => q.at.z),
      ),
      r: Math.max(
        0.5,
        on((q) => q.r),
      ),
    };
  });
}

const cross = (a: Vec, b: Vec) =>
  vec(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const gap = (a: Ball, b: Ball) =>
  [a.at.x - b.at.x, a.at.y - b.at.y, a.at.z - b.at.z] as const;
const dot3 = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y + a.z * b.z;
/** The curve's own axes at every ball, turning no more than it bends. */
function axesOf(balls: Ball[]) {
  let side = vec(1, 0, 0);
  return balls.map((_, i) => {
    const a = balls[Math.max(0, i - 1)].at,
      b = balls[Math.min(balls.length - 1, i + 1)].at,
      along = unit(add(b, a, -1));
    side = unit(add(side, along, -dot3(side, along)));
    return { along, side, up: cross(along, side) };
  });
}

/**
 * Paint tubes as a view shows them, each point the nearest of them all.
 * `hidden` says what stands in front of a point of the picture at a depth.
 * Gives back whether a point on them shows, for what is sewn on after.
 */
export function paintTubes(
  ctx: Ctx,
  tubes: Tube[],
  view: View,
  hidden?: (x: number, y: number, z: number) => boolean,
) {
  const [a, e, f] = [
      ctx.getTransform().a,
      ctx.getTransform().e,
      ctx.getTransform().f,
    ].map((v) => v * FINE),
    [w, h] = [ctx.canvas.width * FINE, ctx.canvas.height * FINE],
    depth = new Float32Array(w * h).fill(-Infinity),
    which = new Int32Array(w * h).fill(-1),
    all = tubes.flatMap(({ balls, material }) => {
      const axes = axesOf(balls),
        long = balls.reduce(
          (sum, b, i) => sum + (i ? Math.hypot(...gap(b, balls[i - 1])) : 0),
          0,
        );
      return balls.map((ball, i) => ({
        ...ball,
        seen: view.at(ball.at),
        s: i / (balls.length - 1),
        long: Math.max(1, long),
        axes: axes[i],
        material,
      }));
    });
  all.forEach(({ seen, r }, n) => {
    const [cx, cy, cr] = [seen.x * a + e, seen.y * a + f, r * a];
    for (let j = Math.floor(cy - cr); j <= cy + cr; j++)
      for (let i = Math.floor(cx - cr); i <= cx + cr; i++) {
        if (i < 0 || j < 0 || i >= w || j >= h) continue;
        const dx = (i + 0.5 - cx) / cr,
          dy = (j + 0.5 - cy) / cr,
          d2 = dx * dx + dy * dy;
        if (d2 >= 1) continue;
        const z = seen.z + r * Math.sqrt(1 - d2),
          o = j * w + i;
        if (z <= depth[o]) continue;
        depth[o] = z;
        which[o] = n;
      }
  });
  const art = document.createElement("canvas");
  art.width = w;
  art.height = h;
  const own = canvas2d(art, "a boss's tube"),
    image = own.createImageData(w, h),
    back = backOf(view);
  for (let o = 0; o < w * h; o++) {
    if (which[o] < 0) continue;
    const x = ((o % w) + 0.5 - e) / a,
      y = (Math.floor(o / w) + 0.5 - f) / a;
    if (hidden?.(x, y, depth[o])) continue;
    const { seen: c, r, s, long, axes, at, material } = all[which[o]],
      seen = unit(vec(x - c.x, -(y - c.y), depth[o] - c.z)),
      n = back(seen),
      p = add(at, n, r),
      color = material({
        // Between two balls: how far the point leans along the curve.
        s: s + (dot3(n, axes.along) * r) / long,
        around: Math.atan2(dot3(n, axes.side), dot3(n, axes.up)),
        p,
        n,
        seen,
        light: view.light(n),
        r,
      });
    image.data.set(
      [color[0], color[1], color[2], 255 * (color[3] ?? 1)],
      o * 4,
    );
  }
  own.putImageData(image, 0, 0);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(art, 0, 0, w / FINE, h / FINE);
  ctx.restore();
  return ({ x, y, z }: Vec) => {
    const [i, j] = [Math.floor(x * a + e), Math.floor(y * a + f)];
    if (hidden?.(x, y, z)) return false;
    return i < 0 || j < 0 || i >= w || j >= h || depth[j * w + i] < z + 1.5;
  };
}
/** From a direction on screen (y up) to the body's own. */
function backOf(view: View) {
  const [x, y, z] = [vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1)].map((v) =>
    view.turn(v),
  );
  return (q: Vec) => vec(dot3(q, x), dot3(q, y), dot3(q, z));
}

/** A place on a tube: the point, and its own right, up and out there. */
export function onTube(balls: Ball[], s: number, around: number) {
  const axes = axesOf(balls),
    i = Math.round(s * (balls.length - 1)),
    { along, side, up } = axes[i],
    n = unit(
      add(add(vec(0, 0, 0), side, Math.sin(around)), up, Math.cos(around)),
    );
  return {
    p: add(balls[i].at, n, balls[i].r),
    n,
    along,
    across: cross(along, n),
  };
}
