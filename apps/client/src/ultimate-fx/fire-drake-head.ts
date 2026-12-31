import { FIRE } from "../fire/tones";
import type { G } from "../fx-kits";
import { HIDE } from "./fire-drake-tones";
import type { Pt } from "./solids";

/**
 * The fire drake's head, seen from the side: a round muzzle and brow, two
 * swept horns and a mane of flame. Cute first and fierce second: its brow
 * leans on its eye, and it has no teeth.
 */

/** Along its way to the nose, and up from it; a corner where it says so. */
type Knot = readonly [along: number, up: number, corner?: "corner"];
type Shape = readonly (readonly [number, number])[];
/** Pieces a curve is cut into between two knots. */
const CUTS = 5;

/** A closed curve through `knots`, smooth but at its corners. */
function curved(knots: readonly Knot[]): Shape {
  const n = knots.length,
    at = (i: number) => knots[(i + n) % n],
    out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const b = at(i),
      c = at(i + 1),
      // A corner takes its way from its own side alone.
      a = b[2] ? b : at(i - 1),
      d = c[2] ? c : at(i + 2);
    for (let s = 0; s < CUTS; s++) {
      const t = s / CUTS,
        on = (k: 0 | 1) =>
          0.5 *
          (2 * b[k] +
            (c[k] - a[k]) * t +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t ** 2 +
            (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      out.push([on(0), on(1)]);
    }
  }
  return out;
}

const HEAD = {
  farHorn: curved([
    [5, 13],
    [2, 22],
    [-7, 30],
    [-20, 34, "corner"],
    [-12, 25],
    [-6, 13],
  ]),
  horn: curved([
    [1, 12],
    [-6, 20],
    [-19, 25],
    [-35, 24, "corner"],
    [-23, 17],
    [-12, 6],
  ]),
  hornShade: curved([
    [-8, 9],
    [-20, 18],
    [-35, 24, "corner"],
    [-21, 21],
    [-7, 14],
  ]),
  mane: curved([
    [0, 13],
    [-12, 16],
    [-27, 14, "corner"],
    [-20, 8, "corner"],
    [-28, 5],
    [-39, 5, "corner"],
    [-27, -2, "corner"],
    [-30, -7],
    [-36, -14, "corner"],
    [-22, -13],
    [-4, -11],
  ]),
  maneHeart: curved([
    [-2, 9],
    [-12, 11],
    [-20, 11, "corner"],
    [-15, 5, "corner"],
    [-22, 3],
    [-30, 3, "corner"],
    [-21, -3, "corner"],
    [-23, -7],
    [-27, -11, "corner"],
    [-16, -9],
    [-4, -8],
  ]),
  /** Jaw and cheek under the skull, a shade darker. */
  jaw: curved([
    [-11, -4],
    [4, -5],
    [22, -5],
    [29, -8],
    [26, -13],
    [14, -15],
    [0, -14],
    [-9, -11],
  ]),
  skull: curved([
    [-14, -5],
    [-15, 4],
    [-9, 13],
    [2, 17],
    [12, 15],
    [18, 10],
    [25, 10],
    [32, 8],
    [35, 2],
    [32, -5],
    [22, -7],
    [10, -8],
    [-2, -10],
  ]),
  lit: curved([
    [-10, 8],
    [-2, 14],
    [9, 13.5],
    [17, 8.5],
    [25, 8],
    [30, 6],
    [25, 4.5],
    [16, 5],
    [6, 10],
    [-3, 10.5],
  ]),
  /** Its lips, from under the nose back to a small smile. */
  smile: curved([
    [32, -4.5, "corner"],
    [22, -6.5],
    [12, -6.5],
    [6, -2.5, "corner"],
    [11, -8.8],
    [22, -8.6],
  ]),
  /** Its heavy brow: over the upper half of its eye, lower toward its nose. */
  brow: curved([
    [0, 9.5],
    [3, 14.5],
    [11, 13.5],
    [17.5, 6],
    [15, 4.6],
    [9, 7],
  ]),
} satisfies Record<string, Shape>;
/** Its eye: where, and half its width. */
const EYE = { u: 9.2, v: 4.6, r: 6 };

/** At (x, y), its nose along (nx, ny). */
export interface HeadPlace extends Pt {
  nx: number;
  ny: number;
}
export function drakeHead(
  g: G,
  { x, y, nx, ny }: HeadPlace,
  size: number,
  alpha: number,
) {
  // `up` is always the sky's side.
  const long = size * 1.3,
    up = (nx >= 0 ? 1 : -1) * long,
    at = (u: number, v: number) => ({
      x: x + nx * u * long + ny * v * up,
      y: y + ny * u * long - nx * v * up,
    }),
    points = (shape: Shape) => shape.map(([u, v]) => at(u, v)),
    fill = (shape: Shape, color: number) =>
      g.fillStyle(color, alpha).fillPoints(points(shape), true),
    lined = (shape: Shape, color: number) => {
      g.lineStyle(5, HIDE.line, alpha).strokePoints(points(shape), true, true);
      fill(shape, color);
    },
    round = (u: number, v: number, r: number, color: number) => {
      const p = at(u, v);
      g.fillStyle(color, alpha).fillCircle(p.x, p.y, r * long);
    };
  lined(HEAD.farHorn, HIDE.hornShade);
  lined(HEAD.mane, FIRE.body);
  fill(HEAD.maneHeart, FIRE.gold);
  lined(HEAD.jaw, HIDE.far);
  lined(HEAD.skull, HIDE.flank);
  fill(HEAD.lit, HIDE.back);
  fill(HEAD.smile, HIDE.line);
  lined(HEAD.horn, HIDE.horn);
  fill(HEAD.hornShade, HIDE.hornShade);
  const { u, v, r } = EYE;
  round(u, v, r + 1.2, HIDE.line);
  round(u, v, r, HIDE.eye);
  // It looks ahead, where it flies.
  round(u + 1.3, v - 0.4, r * 0.76, HIDE.iris);
  round(u + 2, v - 0.6, r * 0.42, HIDE.line);
  round(u + 3.4, v + 0.9, r * 0.2, HIDE.eye);
  lined(HEAD.brow, HIDE.back);
  round(29.5, 4.4, 1.3, HIDE.line);
}
