// Solids as distance fields, for what a lathe or a tube can't turn: a flat
// plate, two blades, a bell with scallops. Body space as in kit/view.ts.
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
/** A box this far from its middle each way, its edges rounded by `round`. */
export const box =
  (at: Vec, half: Vec, round: number): Field =>
  (x, y, z) => {
    const dx = Math.abs(x - at.x) - half.x,
      dy = Math.abs(y - at.y) - half.y,
      dz = Math.abs(z - at.z) - half.z;
    return (
      Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) +
      Math.min(Math.max(dx, dy, dz), 0) -
      round
    );
  };
/** A flat round plate, its edge rounded, its face tipped to its front by `tip`. */
export function plate(at: Vec, radius: number, half: number, tip: number) {
  const s = Math.sin(tip),
    c = Math.cos(tip),
    round = Math.min(half, 5),
    /** How far up its own face a point is, and how far out of it. */
    up = (y: number, z: number) => (y - at.y) * s - (z - at.z) * c,
    out = (y: number, z: number) => (y - at.y) * c + (z - at.z) * s,
    field: Field = (x, y, z) => {
      const over = Math.abs(out(y, z)) - (half - round),
        wide = Math.hypot(x - at.x, up(y, z)) - (radius - round);
      return (
        Math.hypot(Math.max(over, 0), Math.max(wide, 0)) +
        Math.min(Math.max(over, wide), 0) -
        round
      );
    };
  return {
    field,
    up: (p: Vec) => up(p.y, p.z),
    /** How squarely a way out of it is its face's own (−1: its back's). */
    faces: (n: Vec) => n.y * c + n.z * s,
  };
}
/** Whichever is nearer: two solids as one, their joint left sharp. */
export const both =
  (a: Field, b: Field): Field =>
  (x, y, z) =>
    Math.min(a(x, y, z), b(x, y, z));
/** Where two solids overlap, the edge between them rounded over `k`. */
export const rounded = (a: number, b: number, k: number) =>
  Math.max(a, b) + (Math.max(k - Math.abs(a - b), 0) ** 2 / k) * 0.25;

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
