// Several solids painted as one picture: each keeps light off the others, and
// the pen follows a part's edge where it stands before something farther.
import { canvas2d } from "../../app/canvas2d";
import type { Ctx } from "../kit/brush";
import { clamp, type Rgb } from "../kit/color";
import { blend } from "../kit/solid";
import { vec, type View } from "../kit/view";
import { outOf, type Field } from "./field";
import { lightIn, type Lit } from "./light";
import { raysOf, type Hit } from "./march";

export interface Part {
  field: Field;
  /** Parts of one name have no line between them. */
  name: string;
  paint(hit: Hit, lit: Lit): Rgb;
  /** The pen beside it. */
  ink: Rgb;
  /** Its own folds get a line where they stand this far over what is behind. */
  fold?: number;
  /** Over how many units its slope is felt. */
  feel?: number;
}
export interface Scene {
  /** The pen's width, in units. */
  pen: number;
  /** What else stands round it and keeps light off it. */
  around?: Field;
  /** What hides it: other pieces' solids, which are not painted here. */
  behind?: Field;
}
const FAR = 200,
  STEPS = 140,
  NEAR_ENOUGH = 0.04;
/** The pen between two parts, and along a fold, against the pen round the whole. */
const INNER = 0.72,
  FOLD = 0.5;
const NOTHING: Field = () => Infinity;

export function paintScene(
  ctx: Ctx,
  parts: Part[],
  view: View,
  { pen, around = NOTHING, behind = NOTHING }: Scene,
) {
  const { a, e, f } = ctx.getTransform(),
    { width: w, height: h } = ctx.canvas,
    depth = new Float32Array(w * h).fill(-1e6),
    which = new Int16Array(w * h).fill(-1),
    color = new Float32Array(w * h * 3),
    names = [...new Set(parts.map((p) => p.name))],
    group = parts.map((p) => names.indexOf(p.name)),
    rays = raysOf(view),
    { near } = rays,
    own: Field = (x, y, z) => {
      let d = around(x, y, z);
      for (const p of parts) d = Math.min(d, p.field(x, y, z));
      return d;
    },
    light = lightIn(view, own);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = (i + 0.5 - e) / a,
        y = (j + 0.5 - f) / a,
        from = rays.at(x, y, FAR);
      let z = 0,
        hit = -1;
      for (let s = 0; s < STEPS && z < FAR * 2; s++) {
        const px = from.x - near.x * z,
          py = from.y - near.y * z,
          pz = from.z - near.z * z,
          hidden = behind(px, py, pz);
        let d = hidden,
          at = -1;
        for (let k = 0; k < parts.length; k++) {
          const v = parts[k].field(px, py, pz);
          if (v < d) [d, at] = [v, k];
        }
        if (d < NEAR_ENOUGH) {
          hit = at;
          break;
        }
        z += Math.max(0.08, d * 0.84);
      }
      if (hit < 0) continue;
      const part = parts[hit],
        p = vec(from.x - near.x * z, from.y - near.y * z, from.z - near.z * z),
        n = outOf(part.field, p.x, p.y, p.z, part.feel),
        surface: Hit = { p, n, seen: view.turn(n), near, x, y },
        o = j * w + i;
      depth[o] = FAR - z;
      which[o] = hit;
      color.set(part.paint(surface, light(surface)), o * 3);
    }
  const art = document.createElement("canvas");
  art.width = w;
  art.height = h;
  const art2d = canvas2d(art, "a boss's lit scene"),
    image = art2d.createImageData(w, h),
    ring = ringOf(pen, a);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const o = j * w + i,
        mine = which[o],
        deep = depth[o];
      let ink: Rgb | undefined,
        strong = 0;
      for (const [di, dj, d] of ring) {
        const x = i + di,
          y = j + dj;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const q = y * w + x,
          other = which[q];
        if (other < 0 || depth[q] <= deep) continue;
        const over = parts[other];
        let k = 0;
        if (mine < 0) k = cover(pen, d, a);
        else if (group[other] !== group[mine]) k = cover(pen * INNER, d, a);
        else if (over.fold && d <= pen * FOLD) {
          // A step in it, not a slope: more than it already falls the other way.
          const back = (j - dj) * w + i - di,
            slope = which[back] >= 0 ? Math.abs(deep - depth[back]) : 0;
          if (depth[q] - deep - slope * 1.6 > over.fold) k = 0.85;
        }
        if (k > strong) [strong, ink] = [k, over.ink];
      }
      if (mine < 0 && !strong) continue;
      const base: Rgb =
          mine < 0 ? ink! : [color[o * 3], color[o * 3 + 1], color[o * 3 + 2]],
        c = mine >= 0 && ink ? blend(base, ink, strong) : base;
      image.data.set([c[0], c[1], c[2], mine < 0 ? 255 * strong : 255], o * 4);
    }
  art2d.putImageData(image, 0, 0);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(art, 0, 0);
  ctx.restore();
}
/** How much of a pixel the pen covers `d` units from the edge it follows. */
const cover = (wide: number, d: number, a: number) =>
  clamp((wide - d) * a + 0.5);
/** The pixels round one that the pen reaches, and how far each is. */
function ringOf(pen: number, a: number) {
  const reach = Math.ceil(pen * a + 0.5),
    ring: [number, number, number][] = [];
  for (let j = -reach; j <= reach; j++)
    for (let i = -reach; i <= reach; i++) {
      const d = Math.hypot(i, j) / a;
      if ((i || j) && cover(pen, d, a)) ring.push([i, j, d]);
    }
  return ring;
}
