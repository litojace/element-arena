import type { BodyPaint } from "../../pets/pet-bodies";
import { f, fill, lit, oval, stroke } from "../kit";
import { put } from "./around";

/** A cherry petal from its foot at (0, 0) to its notched tip, along x. */
export const petal = (l: number, h: number) =>
  `M0 0C${f(l * 0.12)} ${f(-h * 1.05)} ${f(l * 0.6)} ${f(-h * 1.4)} ${f(l * 0.97)} ${f(-h * 0.5)}Q${f(l * 1.02)} ${f(-h * 0.16)} ${f(l * 0.86)} 0Q${f(l * 1.02)} ${f(h * 0.16)} ${f(l * 0.97)} ${f(h * 0.5)}C${f(l * 0.6)} ${f(h * 1.4)} ${f(l * 0.12)} ${f(h * 1.05)} 0 0Z`;

export interface Bloom {
  color: string;
  heart: string;
  /** Seen from the side: its height's share of its width. */
  flat?: number;
  turn?: number;
  w?: number;
}
/** An open cherry blossom, five notched petals and its stamens. */
export function blossom(
  p: BodyPaint,
  x: number,
  y: number,
  r: number,
  o: Bloom,
) {
  const { color, heart, flat = 1, turn = -90, w = 1.2 } = o;
  const each = (draw: (d: string) => string) =>
    [0, 1, 2, 3, 4]
      .map((i) => put(draw(petal(r, r * 0.42)), 0, 0, { turn: turn + i * 72 }))
      .join("");
  return put(
    each((d) => fill(d, color) + stroke(d, p.line, w)) +
      each(() =>
        stroke(`M${f(r * 0.16)} 0H${f(r * 0.5)}`, heart, r * 0.12, 0.85),
      ) +
      oval(0, 0, r * 0.2, r * 0.2, lit("#ffd84d", 0.2)),
    x,
    y,
    { sx: 1, sy: flat },
  );
}
