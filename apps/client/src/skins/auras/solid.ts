import { lerpColor, mix } from "../fx-timing";
import {
  drawsTriangles,
  shape,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";

/**
 * Solid things that go round the fighter (docs/shop-auras.md, "Solid
 * things"): a carousel's pony, a snail. Each part is convex and has flat
 * faces; the ones turned to the camera are drawn, each as bright as it faces
 * the light, so a thing is right from every side while it goes round.
 */

/** A corner in a thing's own space: `u` the way it goes, `v` away from the
 *  fighter, `h` up. */
export type Corner3 = readonly [u: number, v: number, h: number];
type Face = { corners: number[]; normal: Corner3 };
/** A convex part, worked out once. */
export interface Solid {
  corners: Corner3[];
  faces: Face[];
}
/** What a part is made of: away from the light, beside it and toward it. */
export interface Matter {
  ink: number;
  shade: number;
  base: number;
  lit: number;
}

/** A thing's place on the floor this frame. */
export interface Stand {
  at: (corner: Corner3) => Pt;
  /** How much a face with this normal faces the light, -1 to 1. */
  light: (normal: Corner3) => number;
}
/** The light: from above, a little left, on the camera's side. */
const LIGHT = { x: -0.46, y: 0.3, h: 0.84 };
/** At the ring's two sides a thing is seen from its end. The floor is seen from
 *  so high up there that it would stand on its nose: so it is drawn shorter
 *  and broader there, as a picture of it from its end would be. */
const END_ON = { short: 0.55, wide: 1.3 };
/** A thing whose middle is the stage's (posed.ts), that goes by at angle `a`
 *  of the ring, `k` times as large. */
export function standAt(
  s: AuraStage,
  a: number,
  k: number,
  { short, wide } = END_ON,
): Stand {
  const [c, n] = [Math.cos(a), Math.sin(a)],
    x = (u: number, v: number) => v * c - u * n,
    y = (u: number, v: number) => v * n + u * c,
    [long, broad] = [mix(1, short, c * c), mix(1, wide, c * c)];
  return {
    at: ([u, v, up]) => ({
      x: s.x + x(u * long, v * broad) * k,
      y: s.y + (y(u * long, v * broad) * s.flat - up) * k,
    }),
    light: ([u, v, up]) => x(u, v) * LIGHT.x + y(u, v) * LIGHT.y + up * LIGHT.h,
  };
}

const minus = (p: Corner3, q: Corner3): Corner3 => [
  p[0] - q[0],
  p[1] - q[1],
  p[2] - q[2],
];
const cross = (a: Corner3, b: Corner3): Corner3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dotted = (a: Corner3, b: Corner3) =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Whether a face's fourth corner lies in the plane of the first three: a
 *  bent one, seen from its side, is no convex shape. */
function isFlat([p, q, r, t]: number[], corners: Corner3[]) {
  if (t === undefined) return true;
  const from = corners[p],
    [a, b, c] = [q, r, t].map((i) => minus(corners[i], from)),
    way = cross(a, b);
  return Math.abs(dotted(way, c)) < 1e-6 * (Math.hypot(...way) || 1);
}
/** A bent face as two flat ones. */
const folded = ([p, q, r, t]: number[]) => [
  [p, q, r],
  [p, r, t],
];

function solid(corners: Corner3[], faces: number[][]): Solid {
  const middle = [0, 1, 2].map(
    (i) => corners.reduce((sum, c) => sum + c[i], 0) / corners.length,
  );
  return {
    corners,
    faces: faces.map((face) => {
      const [p, q, r] = face.map((i) => corners[i]),
        way = cross(minus(q, p), minus(r, p)),
        out = way.reduce((sum, x, i) => sum + x * (p[i] - middle[i]), 0) > 0,
        long = (Math.hypot(...way) || 1) * (out ? 1 : -1);
      return {
        // Every face the same way round, seen from outside.
        corners: out ? face : [...face].reverse(),
        normal: way.map((x) => x / long) as unknown as Corner3,
      };
    }),
  };
}
/** Cross sections of as many corners each, joined one to the next: a slab, a
 *  cut stone, a leg. */
export function loft(...rings: Corner3[][]): Solid {
  const n = rings[0].length,
    all = (ring: number) => Array.from({ length: n }, (_, i) => ring * n + i),
    faces = [all(0), all(rings.length - 1)];
  for (let ring = 1; ring < rings.length; ring++)
    for (let i = 0; i < n; i++) {
      const [p, q] = [i, (i + 1) % n];
      faces.push([
        (ring - 1) * n + p,
        (ring - 1) * n + q,
        ring * n + q,
        ring * n + p,
      ]);
    }
  const corners = rings.flat();
  return solid(
    corners,
    faces.flatMap((face) => (isFlat(face, corners) ? [face] : folded(face))),
  );
}
/** A shape seen from the side, `half` thick to each side. */
export const slab = (
  side: readonly (readonly [u: number, h: number])[],
  half: number,
  middle = 0,
) =>
  loft(
    ...[-half, half].map((v) =>
      side.map(([u, h]): Corner3 => [u, middle + v, h]),
    ),
  );

/** Twice the area of a triangle, less than 0 if it goes round the other way. */
export const turned = (p: Pt, q: Pt, r: Pt) =>
  (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
/** The outline round some points. */
export function hull(points: Pt[]): Pt[] {
  const by = [...points].sort((p, q) => p.x - q.x || p.y - q.y),
    half = (of: Pt[]) => {
      const out: Pt[] = [];
      for (const p of of) {
        while (
          out.length > 1 &&
          turned(out[out.length - 2], out[out.length - 1], p) <= 1e-6
        )
          out.pop();
        out.push(p);
      }
      return out.slice(0, -1);
    };
  return [...half(by), ...half(by.reverse())];
}

/** A convex outline pushed out by `by` all round; a sharp corner no farther
 *  than twice that. */
function grown(rim: Pt[], by: number): Pt[] {
  const out = rim.map((p, i) => {
    const q = rim[(i + 1) % rim.length],
      long = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    return { x: (q.y - p.y) / long, y: (p.x - q.x) / long };
  });
  return rim.map((p, i) => {
    const a = out[(i + rim.length - 1) % rim.length],
      b = out[i],
      k = by / Math.max(0.5, 1 + a.x * b.x + a.y * b.y);
    return { x: p.x + (a.x + b.x) * k, y: p.y + (a.y + b.y) * k };
  });
}
/** Its outline, `by` past its edge. Parts that touch share one: draw all
 *  their inks first. */
export function solidInk(
  g: G,
  { at }: Stand,
  { corners }: Solid,
  ink: number,
  by = 1.3,
) {
  // Once more round it: a corner pushed out may fall inside its neighbors' line.
  shape(g, hull(grown(hull(corners.map(at)), by)), ink);
}
/** The color of a face that faces the light by `k` (`Stand.light`). */
export const toneOf = ({ shade, base, lit }: Matter, k: number) =>
  k > 0.3
    ? lerpColor(base, lit, Math.min(1, (k - 0.3) / 0.6))
    : lerpColor(shade, base, Math.max(0, (k + 0.35) / 0.65));
/** The faces of a part that the camera sees. `tint` gives a face its own
 *  matter, by its place in the part. */
export function solidFaces(
  g: G,
  { at, light }: Stand,
  { corners, faces }: Solid,
  matter: Matter | ((face: number) => Matter),
) {
  const placed = corners.map(at),
    of = (face: number) =>
      typeof matter === "function" ? matter(face) : matter;
  // A 2D canvas leaves a hairline between two faces: something under it.
  if (!drawsTriangles(g)) shape(g, hull(placed), of(0).base);
  faces.forEach((face, i) => {
    const pts = face.corners.map((c) => placed[c]);
    let area = 0;
    for (let n = 2; n < pts.length; n++)
      area += turned(pts[0], pts[n - 1], pts[n]);
    if (area >= -0.05) return;
    shape(g, pts, toneOf(of(i), light(face.normal)));
  });
}
