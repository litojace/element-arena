// More solids for the bosses' own ideas, beside inkpurr-ideas/field.ts.
import { vec, type Vec } from "../../../apps/client/src/boss-redesign/kit/view";
import { ball, flow, limb, type Field } from "../inkpurr-ideas/field";

/**
 * A solid that is only worked out near its own round bounds. The bounds are
 * nearer than the solid, so they keep out of reach of its shade (scene.ts looks
 * 18 out), or their edge would show as a line on what stands beside it.
 */
export const near = (at: Vec, r: number, field: Field): Field => {
  const slack = 20;
  return (x, y, z) => {
    const far = Math.hypot(x - at.x, y - at.y, z - at.z) - r;
    return far > slack ? far : field(x, y, z);
  };
};
export const any =
  (...fields: Field[]): Field =>
  (x, y, z) => {
    let d = Infinity;
    for (const f of fields) d = Math.min(d, f(x, y, z));
    return d;
  };
/** A solid seen from a place of its own: moved to `at` and turned about it. */
export function posed(
  at: Vec,
  { roll = 0, yaw = 0, tip = 0 }: { roll?: number; yaw?: number; tip?: number },
) {
  const [cr, sr, cy, sy, ct, st] = [
    Math.cos(roll),
    Math.sin(roll),
    Math.cos(yaw),
    Math.sin(yaw),
    Math.cos(tip),
    Math.sin(tip),
  ];
  /** A point of the body as the solid itself knows it. */
  const own = (x: number, y: number, z: number): Vec => {
    const a = x - at.x,
      b = y - at.y,
      c = z - at.z,
      x1 = a * cr + b * sr,
      y1 = -a * sr + b * cr,
      x2 = x1 * cy - c * sy,
      z1 = x1 * sy + c * cy;
    return vec(x2, y1 * ct + z1 * st, -y1 * st + z1 * ct);
  };
  return {
    own,
    field:
      (f: Field): Field =>
      (x, y, z) => {
        const p = own(x, y, z);
        return f(p.x, p.y, p.z);
      },
  };
}
/** A box, `half` its size, its edges rounded by `round`. */
export const box =
  (half: Vec, round: number): Field =>
  (x, y, z) => {
    const a = Math.abs(x) - half.x + round,
      b = Math.abs(y) - half.y + round,
      c = Math.abs(z) - half.z + round;
    return (
      Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) +
      Math.min(0, Math.max(a, b, c)) -
      round
    );
  };
/** A ring round the axis z, `radius` wide. */
export const hoop =
  (radius: { x: number; y: number }, thick: number): Field =>
  (x, y, z) => {
    const k = Math.hypot(x / radius.x, y / radius.y) || 1e-6,
      out = Math.hypot(x, y) * (1 - 1 / k);
    return Math.hypot(out, z) - thick;
  };
/** A six-sided crystal along y, from the origin up to `tall`. */
export const crystal =
  (tall: number, wide: number): Field =>
  (x, y, z) => {
    let side = -Infinity;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI + 0.3;
      side = Math.max(side, Math.abs(x * Math.cos(a) + z * Math.sin(a)));
    }
    const tip = side * 0.82 + (y - tall) * 0.57;
    return Math.max(side - wide * (0.82 + (0.18 * y) / tall), tip, -y - 6);
  };
/** A five-pointed star facing z, pillowed in the middle. */
export const star =
  (r: number, deep: number): Field =>
  (x, y, z) => {
    const turn = (Math.PI * 2) / 5,
      a = Math.atan2(x, y),
      b = Math.abs(((a + turn * 5.5) % turn) - turn / 2),
      l = Math.hypot(x, y),
      px = l * Math.sin(b),
      py = l * Math.cos(b),
      // From a point of the star to the notch beside it.
      nx = Math.sin(turn / 2) * r * 0.52,
      ny = Math.cos(turn / 2) * r * 0.52,
      ex = nx,
      ey = ny - r,
      len = Math.hypot(ex, ey),
      edge = (px * -ey + (py - r) * ex) / len,
      flat = edge * 0.9,
      swell =
        Math.abs(z) - deep * Math.min(1, Math.max(0.12, -flat / (r * 0.4)));
    const u = Math.max(flat, 0),
      v = Math.max(swell, 0);
    return (Math.hypot(u, v) + Math.min(0, Math.max(flat, swell))) * 0.75 - 2.2;
  };

/** Even places over a ball, `n` of them: unit vectors. */
export const spread = (n: number): Vec[] =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - ((i + 0.5) / n) * 2,
      r = Math.sqrt(1 - y * y),
      a = i * 2.399963;
    return vec(Math.cos(a) * r, y, Math.sin(a) * r);
  });

export interface Lump {
  at: Vec;
  r: number;
  id: number;
}
/** Many round lumps as one solid, found fast: curls of wool, foam, cloud. */
export function lumps(list: Lump[], melt = 3) {
  const SIZE = 16,
    cells = new Map<number, Lump[]>(),
    keyOf = (i: number, j: number, k: number) =>
      (i + 64) * 16384 + (j + 64) * 128 + (k + 64);
  const REACH = 9;
  for (const l of list) {
    const far = l.r + REACH,
      lo = (v: number) => Math.floor((v - far) / SIZE),
      hi = (v: number) => Math.floor((v + far) / SIZE);
    for (let i = lo(l.at.x); i <= hi(l.at.x); i++)
      for (let j = lo(l.at.y); j <= hi(l.at.y); j++)
        for (let k = lo(l.at.z); k <= hi(l.at.z); k++) {
          const key = keyOf(i, j, k),
            cell = cells.get(key);
          if (cell) cell.push(l);
          else cells.set(key, [l]);
        }
  }
  const at = (x: number, y: number, z: number) =>
    cells.get(
      keyOf(Math.floor(x / SIZE), Math.floor(y / SIZE), Math.floor(z / SIZE)),
    );
  return {
    field: ((x, y, z) => {
      const cell = at(x, y, z);
      if (!cell) return REACH;
      let d = REACH;
      for (const { at: c, r } of cell) {
        const e = Math.hypot(x - c.x, y - c.y, z - c.z) - r,
          h = Math.max(melt - Math.abs(d - e), 0) / melt;
        d = Math.min(d, e) - h * h * melt * 0.25;
      }
      return d;
    }) as Field,
    /** The lump a point of the surface belongs to. */
    of(p: Vec) {
      let best: Lump | undefined,
        d = Infinity;
      for (const l of at(p.x, p.y, p.z) ?? []) {
        const e = Math.hypot(p.x - l.at.x, p.y - l.at.y, p.z - l.at.z) - l.r;
        if (e < d) [d, best] = [e, l];
      }
      return best;
    },
  };
}
export { ball, flow, limb };
export { curve, mirrored, tube, type Field } from "../inkpurr-ideas/field";
/** Where a solid's front is at (x, y), `out` before it: for what sits on it. */
export const frontOf = (field: Field, x: number, y: number, out = 0): Vec => {
  let z = 160;
  while (field(x, y, z) > 0.4 && z > -120) z -= 0.4;
  return vec(x, y, z + out);
};
