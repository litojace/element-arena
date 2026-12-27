// A boss as one lit scene: every part of it casts shade on the others, and the
// dark pen follows each part's edge where it stands before something farther.
import { canvas2d } from "../../../apps/client/src/app/canvas2d";
import { OUTLINE_WEIGHT } from "../../../apps/client/src/art-outline";
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import {
  clamp,
  smooth,
  type Rgb,
} from "../../../apps/client/src/boss-redesign/kit/color";
import {
  blend,
  raysOf,
} from "../../../apps/client/src/boss-redesign/kit/solid";
import {
  vec,
  type Vec,
  type View,
} from "../../../apps/client/src/boss-redesign/kit/view";
import { outOf, type Field } from "../inkpurr-ideas/field";

/** The pen, as every fighter's outline is drawn (art-outline.ts thins it). */
const PEN = 2.1 * OUTLINE_WEIGHT * 1.4;
/** From above, on the viewer's left. */
const LIGHT = (() => {
  const v = vec(-0.48, 0.74, 0.47),
    l = Math.hypot(v.x, v.y, v.z);
  return vec(v.x / l, v.y / l, v.z / l);
})();

/** A point of a part's surface, and the light there. */
export interface Lit {
  p: Vec;
  n: Vec;
  /** Which way it faces on screen: x across, y up, z at us. */
  seen: Vec;
  /** 0 deep shade to 1 full light, with what other parts keep off it. */
  light: number;
  /** How open it lies to the sky: 0 in a crease, 1 free. */
  open: number;
  /** Is it out of every shadow: 0 to 1. */
  sun: number;
  /** How far it turns from us: 1 at its edge. */
  edge: number;
  /** The mirror's light: 1 where the sun would glint. */
  glint: number;
}
export interface Part {
  field: Field;
  /** Parts with one name have no line between them. */
  name: string;
  paint: (at: Lit) => Rgb;
  /** Its own folds get a line where they stand this far over what is behind. */
  fold?: number;
  /** The pen beside it. */
  ink?: Rgb;
  /** Over how many units its slope is felt. */
  feel?: number;
  /** Casts no shade (a drop, a string). */
  shadeless?: boolean;
}
/** Evenly scattered over the pixels, and the same every time. */
const grainAt = (i: number, j: number) =>
  (52.9829189 * ((0.06711056 * i + 0.00583715 * j) % 1)) % 1;
const FAR = 230,
  STEPS = 150,
  BOLD = 0.82;

export function paintScene(ctx: Ctx, parts: Part[], view: View, floor = true) {
  const { a, e, f } = ctx.getTransform(),
    { width: w, height: h } = ctx.canvas,
    size = w * h,
    depth = new Float32Array(size).fill(-1e6),
    which = new Int16Array(size).fill(-1),
    color = new Float32Array(size * 3),
    rays = raysOf(view),
    { near } = rays,
    names = [...new Set(parts.map((p) => p.name))],
    casters = parts.filter((p) => !p.shadeless).map((p) => p.field),
    fields = parts.map((p) => p.field);
  // The way to the light, in body space.
  const sunward = rays.at(LIGHT.x, -LIGHT.y, LIGHT.z);
  const solid = (x: number, y: number, z: number) => {
    let d = floor ? y + 1 : 1e9;
    for (const c of casters) d = Math.min(d, c(x, y, z));
    return d;
  };
  /** `grain`, a pixel's own 0 to 1, breaks up the bands its steps would leave. */
  const shade = (p: Vec, n: Vec, grain: number) => {
    let sun = 1,
      t = 5;
    for (let i = 0; i < 40 && t < 130; i++) {
      const d = solid(
        p.x + n.x * 2 + sunward.x * t,
        p.y + n.y * 2 + sunward.y * t,
        p.z + n.z * 2 + sunward.z * t,
      );
      sun = Math.min(sun, 0.5 + (5.5 * d) / t);
      if (sun <= 0) break;
      t += Math.max(2, d * 0.8) * (0.85 + 0.3 * grain);
    }
    let shut = 0;
    for (const [r, k] of [
      [3, 0.5],
      [8, 0.34],
      [18, 0.22],
    ]) {
      const d = solid(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
      shut += k * clamp(1 - d / r);
    }
    return { sun: smooth(0, 1, sun), open: 1 - shut };
  };
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = (i + 0.5 - e) / a,
        y = (j + 0.5 - f) / a,
        from = rays.at(x, y, FAR);
      let z = 0,
        hit = -1;
      for (let s = 0; s < STEPS && z < FAR * 1.75; s++) {
        const px = from.x - near.x * z,
          py = from.y - near.y * z,
          pz = from.z - near.z * z;
        let d = 1e9,
          at = -1;
        for (let k = 0; k < fields.length; k++) {
          const v = fields[k](px, py, pz);
          if (v < d) [d, at] = [v, k];
        }
        if (d < 0.05) {
          hit = at;
          break;
        }
        z += Math.max(0.1, d * BOLD);
      }
      if (hit < 0) continue;
      const part = parts[hit],
        p = vec(from.x - near.x * z, from.y - near.y * z, from.z - near.z * z),
        n = outOf(part.field, p.x, p.y, p.z, part.feel ?? 0.7),
        seen = view.turn(n),
        { sun, open } = shade(p, n, grainAt(i, j)),
        face = seen.x * LIGHT.x + seen.y * LIGHT.y + seen.z * LIGHT.z,
        half = Math.hypot(LIGHT.x, LIGHT.y, LIGHT.z + 1),
        light =
          (0.1 + 0.4 * (0.5 + 0.5 * face)) * (0.35 + 0.65 * open) +
          0.52 * clamp(face) * (0.25 + 0.75 * sun) * (0.6 + 0.4 * open),
        c = part.paint({
          p,
          n,
          seen,
          light,
          open,
          sun,
          edge: 1 - clamp(seen.z),
          glint:
            clamp(
              (seen.x * LIGHT.x + seen.y * LIGHT.y + seen.z * (LIGHT.z + 1)) /
                half,
            ) *
            (0.94 + 0.06 * sun),
        }),
        o = j * w + i;
      depth[o] = FAR - z;
      which[o] = hit;
      color.set(c, o * 3);
    }
  // The pen: it lies on whatever is behind, along the nearer part's edge.
  const art = document.createElement("canvas");
  art.width = w;
  art.height = h;
  const own = canvas2d(art, "a boss's lit scene"),
    image = own.createImageData(w, h),
    group = parts.map((p) => names.indexOf(p.name)),
    reach = Math.ceil(PEN * a + 0.5),
    /** The pen's own edge is soft: how much of a pixel `d` away it covers. */
    cover = (wide: number, d: number) => clamp((wide - d) * a + 0.5),
    ring: [number, number, number][] = [];
  for (let j = -reach; j <= reach; j++)
    for (let i = -reach; i <= reach; i++) {
      const d = Math.hypot(i, j) / a;
      if (cover(PEN, d) && (i || j)) ring.push([i, j, d]);
    }
  const DARK: Rgb = [22, 12, 24];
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
        if (mine < 0) k = cover(PEN, d);
        else if (group[other] !== group[mine]) k = cover(PEN * 0.72, d);
        else if (over.fold && d <= PEN * 0.5) {
          // A step in it, not a slope: more than it already falls the other way.
          const u = i - di,
            v = j - dj,
            r = v * w + u,
            slope =
              u >= 0 && v >= 0 && u < w && v < h && which[r] >= 0
                ? Math.abs(deep - depth[r])
                : 0;
          if (depth[q] - deep - slope * 1.6 > over.fold) k = 0.85;
        }
        if (k > strong) [strong, ink] = [k, over.ink ?? DARK];
      }
      if (mine < 0 && !strong) continue;
      const base: Rgb =
          mine < 0 ? ink! : [color[o * 3], color[o * 3 + 1], color[o * 3 + 2]],
        c = mine >= 0 && ink ? blend(base, ink, strong) : base;
      image.data.set([c[0], c[1], c[2], mine < 0 ? 255 * strong : 255], o * 4);
    }
  own.putImageData(image, 0, 0);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(art, 0, 0);
  ctx.restore();
}
