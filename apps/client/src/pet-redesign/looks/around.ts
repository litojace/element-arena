import type { BodyView } from "../../pets/pet-bodies";
import { f, oval } from "../kit";
import { TURN } from "../sproutling-place";

/**
 * Places on a round body, the same ones from every side: a spot, a petal or
 * a tower keeps its place as the pet turns.
 */
export interface Ball {
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** How far a point's nearness lowers it: seen from a little above. */
  tip?: number;
}
export interface Spot {
  x: number;
  y: number;
  /** 1 nearest us, 0 at the edge, below 0 on the far side. */
  z: number;
  /** How wide a thing lying flat there looks (0 at the edge, 1 facing us). */
  wide: number;
}
const RAD = Math.PI / 180;
/** `lon` degrees round it (0 its front, 90 its left as we face it), `lat` up. */
export const spotOn =
  (view: BodyView, { x, y, rx, ry, tip = 0 }: Ball) =>
  (lon: number, lat = 0): Spot => {
    const a = (lon + TURN[view]) * RAD,
      up = lat * RAD;
    const z = Math.cos(up) * Math.cos(a);
    return {
      x: f(x + rx * Math.cos(up) * Math.sin(a)),
      y: f(y - ry * Math.sin(up) + z * tip),
      z: f(z),
      wide: f(Math.abs(Math.cos(a))),
    };
  };
/** `n` places evenly round it, from `first`, the farthest first. */
export const ring = (
  at: (lon: number) => Spot,
  n: number,
  first = 0,
): readonly (Spot & { i: number; lon: number })[] =>
  Array.from({ length: n }, (_, i) => {
    const lon = first + (i * 360) / n;
    return { ...at(lon), i, lon };
  }).sort((a, b) => a.z - b.z);
/** Drawn about (0, 0), put at (x, y), turned, squeezed. */
export const put = (
  svg: string,
  x: number,
  y: number,
  {
    turn = 0,
    sx = 1,
    sy = sx,
  }: { turn?: number; sx?: number; sy?: number } = {},
) =>
  `<g transform="translate(${f(x)} ${f(y)})${turn ? ` rotate(${f(turn)})` : ""}${sx === 1 && sy === 1 ? "" : ` scale(${f(sx)} ${f(sy)})`}">${svg}</g>`;
/** A cloud of leaves or fluff: round lobes under one outline. */
export const cloud = (
  lobes: readonly (readonly [x: number, y: number, r: number])[],
  line: string,
  paint: string,
  w = 1.9,
) =>
  lobes.map(([x, y, r]) => oval(x, y, r + w, r * 0.94 + w, line)).join("") +
  lobes.map(([x, y, r]) => oval(x, y, r, r * 0.94, paint)).join("");
