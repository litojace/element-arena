import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/** Flowers of this collection, each drawn round (0, 0), some 14 units wide. */
interface Tones {
  lit: string;
  base: string;
  deep: string;
}
export const MARIGOLD: Tones = {
    lit: "#ffd45c",
    base: "#ff9d1f",
    deep: "#bf4c08",
  },
  ROSE: Tones = { lit: "#ff9dbd", base: "#ee3f7c", deep: "#97154b" },
  SCARLET: Tones = { lit: "#ff9a80", base: "#e23440", deep: "#861226" },
  VIOLET: Tones = { lit: "#d9b3ff", base: "#9a55dc", deep: "#4f2390" },
  SUN: Tones = { lit: "#fff3a0", base: "#ffd23c", deep: "#c07a10" },
  WHITE: Tones = { lit: "#ffffff", base: "#fff4e4", deep: "#c79a8c" };

const petals = (count: number, r: number, wide: number, turn = 0) =>
  Array.from({ length: count }, (_, i) => {
    const a = ((i + turn) * 2 * Math.PI) / count;
    return `M${(Math.cos(a) * r + wide).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}a${wide} ${wide} 0 1 1 ${-2 * wide} 0a${wide} ${wide} 0 1 1 ${2 * wide} 0Z`;
  }).join("");
/** The ink round it is the champion's own, a little thinner than its outline. */
const INKED = ' stroke-width="1.6"';

/** A cempasúchil: a round pompon of ruffled petals. */
export const marigold = (_: Kit, { lit, base, deep }: Tones = MARIGOLD) =>
  path(petals(9, 5, 2.4), deep, INKED) +
  flat(petals(9, 5, 2.4), base) +
  flat(petals(8, 3.4, 2.1, 0.5), deep, 0.55) +
  flat(petals(8, 3, 2.1, 0.5), lit) +
  flat(petals(5, 1.4, 1.6), base) +
  dot(-0.5, -0.7, 1.1, 1.1, lit);
/** A dahlia: rows of pointed petals round a bright heart. */
export const dahlia = (_: Kit, { lit, base, deep }: Tones = ROSE) => {
  const row = (count: number, r: number, wide: number, turn: number) =>
    Array.from({ length: count }, (_, i) => {
      const a = ((i + turn) * 2 * Math.PI) / count,
        at = (d: number, off: number) =>
          `${(Math.cos(a + off) * d).toFixed(1)} ${(Math.sin(a + off) * d).toFixed(1)}`;
      return `M0 0Q${at(r * 0.8, -wide)} ${at(r, 0)}Q${at(r * 0.8, wide)} 0 0Z`;
    }).join("");
  return (
    path(row(10, 8.4, 0.44, 0), base, INKED) +
    line(row(10, 8.2, 0.02, 0), deep, 0.8, 0.8) +
    path(row(8, 5.8, 0.5, 0.5), lit, ` stroke="${deep}" stroke-width=".9"`) +
    dot(0, 0, 2.2, 2.2, "#c07a10") +
    dot(-0.2, -0.2, 1.6, 1.6, "#ffd23c")
  );
};
/** A five-petaled flower, as embroiderers sew it. */
export const blossom = ({ lit, base, deep }: Tones, r = 3) =>
  flat(petals(5, r, r * 0.72, 0.25), base) +
  dot(0, 0, r * 0.86, r * 0.86, deep) +
  dot(0, 0, r * 0.6, r * 0.6, lit);
/** A pair of leaves behind a flower, pointing left and right. */
export const leaves = (color = "#3c9a58", lit = "#8fdc84") =>
  path(
    "M0 1Q-6 -6 -13 -2.6Q-8 4.4 0 1ZM0 1Q6 -6 13 -2.6Q8 4.4 0 1Z",
    color,
    INKED,
  ) + line("M-2 .4Q-6 -1.6 -10.6 -1.8M2 .4Q6 -1.6 10.6 -1.8", lit, 1);
export const at = (art: string, x: number, y: number, size = 1, turn = 0) =>
  group(
    art,
    `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn}) scale(${size})`,
  );
