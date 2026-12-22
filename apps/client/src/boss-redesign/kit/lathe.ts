// Something turned on a wheel and hollow, open at the bottom: a paper
// lantern, a bell. Every point of the picture is looked up along its own way
// in, so the far wall shows through the open end. Slow to paint, like
// kit/solid.ts: ship its page as a picture.
import { canvas2d } from "../../app/canvas2d";
import type { Ctx } from "./brush";
import type { Rgb } from "./color";
import { raysOf, type Skin } from "./solid";
import { unit, vec, type Vec, type View } from "./view";

export interface Lathe {
  top: number;
  bottom: number;
  /** How far out its wall is at a height. */
  radius(y: number): number;
}
/** A point of its wall the view shows. */
export interface Wall extends Skin {
  /** How far round it is: 0 straight ahead, more to its left. */
  around: number;
  /** Is it the inside, seen through the open end? */
  within: boolean;
}
/** Every pixel is the middle of this many each way. */
const FINE = 2;
/** How far apart the looks along a way in are, and how near is on the wall. */
const STEP = 1.5,
  CLOSE = 0.02;

const holds = ({ top, bottom, radius }: Lathe, p: Vec) =>
  p.y > bottom && p.y < top && Math.hypot(p.x, p.z) < radius(p.y);

/** The first wall along the way in at (x, y), if there is one. */
function wallAt(
  lathe: Lathe,
  way: (z: number) => Vec,
  far: number,
): { p: Vec; within: boolean } | null {
  let was = false,
    through = false;
  for (let z = far; z > -far; z -= STEP) {
    const now = holds(lathe, way(z));
    if (now === was) continue;
    let [a, b] = [z + STEP, z];
    while (a - b > CLOSE) {
      const mid = (a + b) / 2;
      if (holds(lathe, way(mid)) === was) a = mid;
      else b = mid;
    }
    const p = way(b),
      open =
        p.y - lathe.bottom < 0.2 &&
        Math.hypot(p.x, p.z) < lathe.radius(lathe.bottom) - 0.4;
    if (now && open) through = true;
    else if (now || through) return { p, within: through };
    was = now;
  }
  return null;
}
/** Which way its wall faces outside at a point. */
export function wayOut({ radius }: Lathe, { x, y, z }: Vec): Vec {
  const slope = (radius(y + 0.5) - radius(y - 0.5)) / 1,
    r = Math.hypot(x, z) || 1;
  return unit(vec(x / r, -slope, z / r));
}

export function paintLathe(
  ctx: Ctx,
  lathe: Lathe,
  view: View,
  material: (at: Wall) => Rgb,
) {
  const { a, e, f } = ctx.getTransform(),
    { width: w, height: h } = ctx.canvas,
    [wide, tall] = [w * FINE, h * FINE];
  const art = document.createElement("canvas");
  art.width = wide;
  art.height = tall;
  const own = canvas2d(art, "a boss's turned body"),
    image = own.createImageData(wide, tall),
    rays = raysOf(view),
    far = Math.hypot(
      Math.max(Math.abs(lathe.top), Math.abs(lathe.bottom)),
      lathe.radius((lathe.top + lathe.bottom) / 2) * 1.5,
    );
  for (let o = 0; o < wide * tall; o++) {
    const x = (((o % wide) + 0.5) / FINE - e) / a,
      y = ((Math.floor(o / wide) + 0.5) / FINE - f) / a,
      hit = wallAt(lathe, (z) => rays.at(x, y, z), far);
    if (!hit) continue;
    const { p, within } = hit,
      n = wayOut(lathe, p),
      color = material({
        p,
        n,
        seen: view.turn(n),
        light: view.light(n),
        around: Math.atan2(p.x, p.z),
        within,
      });
    image.data.set([color[0], color[1], color[2], 255], o * 4);
  }
  own.putImageData(image, 0, 0);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(art, 0, 0, w, h);
  ctx.restore();
}
