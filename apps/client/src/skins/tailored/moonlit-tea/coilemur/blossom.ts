import { dot, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { bloom, leaf } from "../bloom";
import { stick } from "../hairpin";

export const INK = "#511730";
/** A slice of honeyed orange behind one orange blossom. */
const PETAL =
  "M0 1Q-5.6 -4 -4.6 -10.6Q-2.6 -15.4 0 -15.8Q2.6 -15.4 4.6 -10.6Q5.6 -4 0 1Z";
const SEGMENTS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2;
  return `M0 0L${(Math.cos(a) * 8.6).toFixed(1)} ${(Math.sin(a) * 8.6).toFixed(1)}`;
}).join("");
const slice =
  `<g transform="translate(10 8)">` +
  dot(0, 0, 13, 13, INK) +
  dot(0, 0, 11.3, 11.3, "#f58a1f") +
  dot(0, 0, 9.6, 9.6, "#ffe9bd") +
  dot(0, 0, 8.6, 8.6, "#ffb038") +
  line(SEGMENTS, "#ffe9bd", 1.5) +
  dot(-4, -4.6, 1.9, 1.2, "#fff6dc") +
  "</g>";
export const blossom = (k: Kit) =>
  stick(INK) +
  leaf(20, INK, { long: 20 }) +
  leaf(-100, INK, { long: 18 }) +
  slice +
  `<g transform="translate(-3 -2) scale(.82)">` +
  bloom(k, "orangeflower", {
    petal: PETAL,
    count: 5,
    reach: 15.8,
    colors: ["#ffe7a6", "#ffffff", "#fff9ee"],
    ink: INK,
  }) +
  dot(0, 0, 4, 4, "#f6b52c") +
  dot(-1, -1, 1.5, 1.5, "#fff0b8") +
  "</g>";
/** On the cloth: three cells of honeycomb, one of them full. */
const cell = (x: number, y: number, fill: string) =>
  path(
    `M${x} ${y - 2.7}L${x + 2.4} ${y - 1.35}V${y + 1.35}L${x} ${y + 2.7}L${x - 2.4} ${y + 1.35}V${y - 1.35}Z`,
    fill,
    ' stroke="#f7cf6b" stroke-width="1"',
  );
export const PRINT =
  cell(-2.4, 1.6, "none") + cell(2.4, 1.6, "#f0b23c") + cell(0, -2.5, "none");
