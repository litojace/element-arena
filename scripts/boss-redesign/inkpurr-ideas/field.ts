// Solids as distance fields: round masses that run together as liquid does.
// Body space as in kit/view.ts: x its left on screen's right, y up, z at us;
// the origin is the floor under it.
import { vec, type Vec } from "../../../apps/client/src/boss-redesign/kit/view";

/** How far a point is from a solid's surface (below zero: inside). */
export type Field = (x: number, y: number, z: number) => number;

export const ball =
  (at: Vec, size: Vec): Field =>
  (x, y, z) => {
    const px = (x - at.x) / size.x,
      py = (y - at.y) / size.y,
      pz = (z - at.z) / size.z,
      k0 = Math.sqrt(px * px + py * py + pz * pz),
      k1 = Math.sqrt(
        (px / size.x) ** 2 + (py / size.y) ** 2 + (pz / size.z) ** 2,
      );
    return k1 < 1e-9 ? -Math.min(size.x, size.y, size.z) : (k0 * (k0 - 1)) / k1;
  };
/** A limb between two points, `ra` thick at the first and `rb` at the second. */
export const limb =
  (a: Vec, b: Vec, ra: number, rb: number): Field =>
  (x, y, z) => {
    const bx = b.x - a.x,
      by = b.y - a.y,
      bz = b.z - a.z,
      t = Math.max(
        0,
        Math.min(
          1,
          ((x - a.x) * bx + (y - a.y) * by + (z - a.z) * bz) /
            (bx * bx + by * by + bz * bz),
        ),
      );
    return (
      Math.hypot(x - a.x - bx * t, y - a.y - by * t, z - a.z - bz * t) -
      (ra + (rb - ra) * t)
    );
  };
/** Run two solids together over `k` units. */
const melt = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
/** Many solids as one, each flowing into the ones before it over its `k`. */
export const flow =
  (parts: [field: Field, k: number][]): Field =>
  (x, y, z) => {
    let d = parts[0][0](x, y, z);
    for (let i = 1; i < parts.length; i++)
      d = melt(d, parts[i][0](x, y, z), parts[i][1]);
    return d;
  };
/** The same solid on its other side. */
export const mirrored =
  (field: Field): Field =>
  (x, y, z) =>
    field(-x, y, z);

/** A limb through many points, evenly round: points and their thickness. */
export function hose(points: (Vec & { r: number })[], k: number): Field {
  const parts = points
    .slice(1)
    .map((b, i) => limb(points[i], b, points[i].r, b.r));
  return flow(parts.map((f) => [f, k]));
}
/** A smooth curve through points, `n` steps to a stretch (Catmull–Rom). */
export function curve(points: (Vec & { r: number })[], n = 6) {
  const out: (Vec & { r: number })[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const at = (j: number) =>
      points[Math.max(0, Math.min(points.length - 1, j))];
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < n; s++) {
      const t = s / n,
        of = (key: "x" | "y" | "z" | "r") =>
          0.5 *
          (2 * b[key] +
            (c[key] - a[key]) * t +
            (2 * a[key] - 5 * b[key] + 4 * c[key] - d[key]) * t * t +
            (3 * b[key] - a[key] - 3 * c[key] + d[key]) * t * t * t);
      out.push({ ...vec(of("x"), of("y"), of("z")), r: of("r") });
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/** The way out of a solid at a point. */
export function outOf(field: Field, x: number, y: number, z: number): Vec {
  const e = 0.6,
    a = field(x + e, y - e, z - e),
    b = field(x - e, y - e, z + e),
    c = field(x - e, y + e, z - e),
    d = field(x + e, y + e, z + e),
    nx = a - b - c + d,
    ny = -a - b + c + d,
    nz = -a + b - c + d,
    l = Math.hypot(nx, ny, nz) || 1;
  return vec(nx / l, ny / l, nz / l);
}
