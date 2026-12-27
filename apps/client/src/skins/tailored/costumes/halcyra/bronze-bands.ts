import { dot, line } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";
import { BRONZE, GOLD } from "./cloth";

/**
 * The bands on the dress, as the smith drew them on the dagger from Núi Nưa:
 * lines that run side by side, dots, and small circles with a dot in them.
 */
const n = (v: number) => +v.toFixed(2);
/** Lines side by side round the cloth. */
const parallels = (on: Drape, heights: readonly number[]) =>
  heights
    .map(
      (v) =>
        line(on.level(v), BRONZE.deep, 2.4, 0.6) +
        line(on.level(v), GOLD, 1.2, 0.95),
    )
    .join("");
/** A small circle with a dot in it, narrowed as the cloth turns away. */
const circle = (on: Drape, u: number, v: number, r: number) => {
  const { x, y, narrow } = on.spot(u, v),
    rx = n(r * Math.max(0.4, narrow));
  return (
    `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${rx}" ry="${r}" fill="${BRONZE.deep}" stroke="${GOLD}" stroke-width="1.1"/>` +
    dot(n(x), n(y), n(rx * 0.36), n(r * 0.36), GOLD)
  );
};
/** Three short strokes side by side. */
const strokes = (on: Drape, u: number, v: number, tall: number) =>
  [-0.045, 0, 0.045]
    .map((by) => {
      const a = on.spot(u + by, v - tall / 2),
        b = on.spot(u + by, v + tall / 2);
      return `M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}`;
    })
    .join("");
/** Circles and groups of strokes by turns, between two pairs of lines. */
export const castBand = (on: Drape, v: number, tall = 6.4) => {
  const turns = Array.from({ length: 11 }, (_, i) => n(-0.9 + i * 0.18));
  const half = tall / 2;
  return (
    parallels(on, [v - half - 1.2, v + half + 1.2]) +
    line(
      turns
        .filter((_, i) => i % 2)
        .map((u) => strokes(on, u, v, tall * 0.66))
        .join(""),
      GOLD,
      1,
      0.95,
    ) +
    turns
      .filter((_, i) => !(i % 2))
      .map((u) => circle(on, u, v, 2.3))
      .join("")
  );
};
/** One row of dots. */
export const dotted = (on: Drape, v: number) =>
  Array.from({ length: 13 }, (_, i) => {
    const { x, y, narrow } = on.spot(-0.9 + i * 0.15, v);
    return dot(n(x), n(y), n(0.95 * Math.max(0.45, narrow)), 0.95, GOLD);
  }).join("");
