// Solids as distance fields: round masses that run together as liquid does.
// Body space as in kit/view.ts: x its left on screen's right, y up, z at us;
// the origin is the floor under it.
import { vec, type Vec } from "../kit/view";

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

/** A point on a curve, and how thick the limb round it is there. */
export type Bead = Vec & { r: number };
/** One round limb along a fine curve. */
export function tube(points: Bead[]) {
  /** The bend nearest to a point. */
  const nearest = (x: number, y: number, z: number) => {
    let best = Infinity,
      at = 0;
    for (let i = 0; i < points.length; i++) {
      const p = points[i],
        d = (x - p.x) ** 2 + (y - p.y) ** 2 + (z - p.z) ** 2;
      if (d < best) [best, at] = [d, i];
    }
    return at;
  };
  const stretches = points
      .slice(1)
      .map((b, i) => limb(points[i], b, points[i].r, b.r)),
    field: Field = (x, y, z) => {
      const i = nearest(x, y, z);
      return Math.min(
        stretches[Math.max(0, i - 1)](x, y, z),
        stretches[Math.min(stretches.length - 1, i)](x, y, z),
      );
    };
  return {
    field,
    /** Where a point lies: how far along (0 to 1), and how far across as we
     * see it from the front (−1 to 1). */
    place({ x, y, z }: Vec) {
      const i = nearest(x, y, z),
        a = points[Math.max(0, i - 1)],
        b = points[Math.min(points.length - 1, i + 1)],
        dx = b.x - a.x,
        dy = b.y - a.y,
        l = Math.hypot(dx, dy) || 1,
        along = ((x - points[i].x) * dx + (y - points[i].y) * dy) / l;
      return {
        way: (i + (2 * along) / l) / (points.length - 1),
        across:
          ((y - points[i].y) * dx - (x - points[i].x) * dy) / l / points[i].r,
      };
    },
  };
}
/** A smooth curve through points, `n` steps to a stretch (Catmull–Rom). */
export function curve(points: Bead[], n = 6) {
  const out: Bead[] = [];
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

/** The way out of a solid at a point, felt for over `e` units round it. */
export function outOf(
  field: Field,
  x: number,
  y: number,
  z: number,
  e = 0.6,
): Vec {
  const a = field(x + e, y - e, z - e),
    b = field(x - e, y - e, z + e),
    c = field(x - e, y + e, z - e),
    d = field(x + e, y + e, z + e),
    nx = a - b - c + d,
    ny = -a - b + c + d,
    nz = -a + b - c + d,
    l = Math.hypot(nx, ny, nz) || 1;
  return vec(nx / l, ny / l, nz / l);
}

/** `z` along a ray that went in too deep, brought back out onto the skin. */
export function ontoSkin(field: Field, from: Vec, near: Vec, z: number) {
  for (let i = 0; i < 8; i++) {
    const d = field(
      from.x - near.x * z,
      from.y - near.y * z,
      from.z - near.z * z,
    );
    if (d > -0.05) break;
    z += d;
  }
  return z;
}
