/** The ground a map from above is drawn on, in its place's own units: 1 is a
 *  champion's height, x along the picture and y toward us. */
import type { FilmedShot } from "../holes";
import type { Lens } from "../../episodes/ep2/kitchen/lens";

/** A shot, with the camera at its first and its last frame if it has one in
 *  the place. */
export interface MappedShot extends FilmedShot {
  lenses?: readonly Lens[];
}
export interface Ground {
  /** The piece of it a panel shows. */
  view: { left: number; right: number; back: number; front: number };
  /** What stands there, as SVG. */
  drawn: string;
  /** Under the grid: floor, water. */
  floor: string;
  /** Who is on the map, in which color, from the back to the front. */
  colors: Readonly<Record<string, string>>;
}
const INK = "#2b1a12";

export const text = (x: number, y: number, s: string, size = 0.17, more = "") =>
  `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-size="${size}" ${more}>${s}</text>`;
/** A box on the floor from corner to corner, with its name in it. */
export const footprint = (
  it: { x0: number; x1: number; back: number; front: number },
  fill: string,
  name = "",
  words = INK,
) =>
  `<rect x="${it.x0}" y="${it.back}" width="${it.x1 - it.x0}" height="${it.front - it.back}" fill="${fill}" stroke="${INK}" stroke-width=".02"/>${name && text((it.x0 + it.x1) / 2, (it.back + it.front) / 2 + 0.05, name, 0.15, `text-anchor="middle" fill="${words}"`)}`;
export const round = (
  it: { x: number; y: number; radius: number },
  fill: string,
  name = "",
) =>
  `<circle cx="${it.x}" cy="${it.y}" r="${it.radius}" fill="${fill}" stroke="${INK}" stroke-width=".02"/>${name && text(it.x, it.y + 0.05, name, 0.15, 'text-anchor="middle"')}`;
