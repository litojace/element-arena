import type { BodyPaint } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, lit, stroke } from "../../kit";
import { sprig } from "../../leaf";
import type { LookDraw, SkinLook } from "../look";
import { scatter } from "./wrap";

/** Half a maple leaf's edge from its foot to its tip: along it, out from it. */
const HALF = [
  [0.12, 0.1],
  [-0.02, 0.66],
  [0.14, 0.58],
  [0.2, 0.84],
  [0.33, 0.34],
  [0.42, 0.9],
  [0.5, 0.84],
  [0.6, 1.24],
  [0.68, 0.78],
  [0.78, 0.82],
  [0.64, 0.26],
  [0.76, 0.34],
  [0.8, 0.2],
] as const;
/** A five-pointed maple leaf, its foot at (0, 0), along x. */
function mapleLeaf(p: BodyPaint, l: number, h: number) {
  const red = p.c.accent;
  const line = (dir: 1 | -1) =>
    HALF.map(([x, y]) => `${f(x * l)} ${f(dir * y * h)}`);
  const d = `M0 0L${line(-1).join("L")}L${l} 0L${line(1).reverse().join("L")}Z`;
  const low = `M0 0L${l} 0L${line(1).reverse().join("L")}Z`;
  const ribs = `M${f(l * 0.04)} 0H${f(l * 0.84)}M${f(l * 0.12)} 0L${f(l * 0.24)} ${f(-h * 0.6)}M${f(l * 0.12)} 0L${f(l * 0.24)} ${f(h * 0.6)}M${f(l * 0.22)} 0L${f(l * 0.58)} ${f(-h * 0.78)}M${f(l * 0.22)} 0L${f(l * 0.58)} ${f(h * 0.78)}`;
  const heart = `M0 0L${f(l * 0.2)} ${f(-h * 0.44)}L${f(l * 0.36)} ${f(-h * 0.3)}L${f(l * 0.54)} ${f(-h * 0.5)}L${f(l * 0.58)} ${f(-h * 0.2)}L${f(l * 0.76)} 0L${f(l * 0.58)} ${f(h * 0.2)}L${f(l * 0.54)} ${f(h * 0.5)}L${f(l * 0.36)} ${f(h * 0.3)}L${f(l * 0.2)} ${f(h * 0.44)}Z`;
  return (
    fill(d, mix(red, "#e8432a", 0.45)) +
    fill(heart, "#ffa63d", 0.9) +
    fill(low, deep(red), 0.26) +
    stroke(ribs, "#ffe0a3", 1, 0.95) +
    stroke(d, p.line, 1.7)
  );
}
/** Leaf veins fading down its coat. */
const VEINS = [
  [84, 12, 0],
  [-84, 12, 0],
  [180, 14, 0],
  [132, -2, 8],
  [-132, -2, -8],
] as const;

/** Autumn Maple: two maple leaves, orange at the heart and red at the tips. */
const draw: LookDraw = (p, view) => ({
  body: {
    marks: scatter(view, VEINS, (i) =>
      stroke(
        "M0 20V-16M0 12L-9 3M0 12L9 3M0 3L-8 -6M0 3L8 -6M0 -6L-5 -12M0 -6L5 -12",
        mix(p.c.accent, p.c.body, 0.3),
        1.5,
        i === 2 ? 0.7 : 0.5,
      ),
    ),
  },
  instead: {
    top: sprig(p, view, {
      y: 35,
      leaf: (x, y, [long, half, up], dir) =>
        `<g transform="translate(${x} ${y}) scale(${dir} 1) rotate(${-up + 2})">${mapleLeaf(p, long * 1.16, half * 1.5)}</g>`,
      middle: (x, y) =>
        fill(
          `M${x} ${y + 2}Q${x - 4.6} ${y - 1} ${x} ${y - 6}Q${x + 4.6} ${y - 1} ${x} ${y + 2}Z`,
          lit(p.c.trim, 0.1),
        ) +
        stroke(
          `M${x} ${y + 2}Q${x - 4.6} ${y - 1} ${x} ${y - 6}Q${x + 4.6} ${y - 1} ${x} ${y + 2}Z`,
          p.line,
          1.4,
        ),
    }),
  },
});
export const maple: SkinLook = { draw };
