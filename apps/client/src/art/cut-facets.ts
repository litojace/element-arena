/**
 * Small shaded facets for things drawn live in a fight (Prismell's window,
 * its Glare's eye): a material's tone is worked out from which way a facet
 * faces the light, so a frame has thickness and glass is cut, with no
 * picture to make or load.
 */
import type Phaser from "phaser";

export type Point = readonly [x: number, y: number];
/** Four corners in order round the shape; drawn as two triangles. */
export type Quad = readonly [Point, Point, Point, Point];
export interface Facet {
  at: Quad;
  /** The two triangles' colors. */
  tones: readonly [number, number];
}
/** What a thing is made of: in shade, flat on, and facing the light. */
export interface Material {
  shade: number;
  body: number;
  shine: number;
}

/** The dark line round things. */
export const LEAD = 0x1d182b;
export const GILT = { shade: 0x6e4a1c, body: 0xd0a04a, shine: 0xffeeb4 };
export const MARBLE = { shade: 0xa89a88, body: 0xe6dccb, shine: 0xfffaf0 };

/** Where the light comes from: above, a little to the left. */
const SUN: Point = [-0.36, -0.93];
/** How far something leaning toward (x, y) faces the light (-1 to 1). */
export const facingSun = (x: number, y: number) => x * SUN[0] + y * SUN[1];

/** `k` of the way from color `a` to color `b`. */
export const mix = (a: number, b: number, k: number) =>
  [16, 8, 0].reduce((sum, s) => {
    const from = (a >> s) & 255;
    return sum + (Math.round(from + (((b >> s) & 255) - from) * k) << s);
  }, 0);

/** A material turned `facing` the light: -1 away, 0 flat on, 1 straight at it. */
export const tone = (m: Material, facing: number) =>
  facing < 0
    ? mix(m.body, m.shade, Math.min(1, -facing))
    : mix(m.body, m.shine, Math.min(1, facing));

/** Draw one facet (a triangle when its last two corners are the same point). */
export function fillFacet(
  g: Phaser.GameObjects.Graphics,
  at: Quad,
  [one, two]: readonly [number, number],
  alpha: number,
) {
  const [a, b, c, d] = at;
  g.fillStyle(one, alpha).fillTriangle(a[0], a[1], b[0], b[1], c[0], c[1]);
  if (c !== d)
    g.fillStyle(two, alpha).fillTriangle(a[0], a[1], c[0], c[1], d[0], d[1]);
}
