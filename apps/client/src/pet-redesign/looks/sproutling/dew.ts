import type { BodyPaint } from "../../../pets/pet-bodies";
import { deep, f, fill, lit, oval, stroke } from "../../kit";
import { leaf, sprig } from "../../leaf";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { scatter } from "./wrap";

const WATER = "#9fdcff";

/** The first drop of the day, (0, 0) its middle, a rainbow caught in it. */
function drop(p: BodyPaint, r: number) {
  const d = `M0 ${f(-r * 1.36)}C${f(r * 0.34)} ${f(-r * 0.92)} ${r} ${f(-r * 0.5)} ${r} ${f(r * 0.12)}A${r} ${f(r * 0.92)} 0 0 1 ${-r} ${f(r * 0.12)}C${-r} ${f(-r * 0.5)} ${f(-r * 0.34)} ${f(-r * 0.92)} 0 ${f(-r * 1.36)}Z`;
  const bow = (k: number, c: string) =>
    stroke(
      `M${f(-r * k)} ${f(r * 0.34)}Q${f(-r * k * 0.6)} ${f(r * (0.2 + k * 0.86))} ${f(r * 0.06)} ${f(r * (0.2 + k * 0.84))}Q${f(r * k * 0.7)} ${f(r * (0.16 + k * 0.76))} ${f(r * k)} ${f(r * 0.1)}`,
      c,
      1.5,
      0.95,
    );
  return (
    fill(d, WATER) +
    oval(-r * 0.14, -r * 0.12, r * 0.72, r * 0.66, "#e4f7ff", 0.9) +
    bow(0.8, "#ff9fc0") +
    bow(0.66, "#ffe07a") +
    bow(0.52, "#8fe6b4") +
    oval(-r * 0.36, -r * 0.42, r * 0.22, r * 0.34, "#ffffff", 1, 30) +
    `<circle cx="${f(-r * 0.5)}" cy="${f(r * 0.1)}" r="${f(r * 0.1)}" fill="#ffffff"/>` +
    stroke(d, p.line, 1.7)
  );
}
/** Small drops on its skin: a trail down its back, a few at its sides. */
const BEADS = [
  [180, 48, 0, 2.4],
  [174, 24, 0, 3.4],
  [184, -2, 0, 4.4],
  [140, 34, 0, 1.8],
  [-138, 14, 0, 2.2],
  [132, -14, 0, 2.6],
  [-128, -30, 0, 1.8],
  [84, 30, 0, 2.6],
  [-82, 28, 0, 2.4],
  [98, 2, 0, 1.8],
  [-104, 40, 0, 1.6],
  [30, 56, 0, 1.9],
  [-24, 62, 0, 1.5],
] as const;
const at = BEADS.map(([lon, lat, turn]) => [lon, lat, turn] as const);

/** Morning Dew: one great drop cupped by its two leaves, more on its skin. */
const draw: LookDraw = (p, view) => ({
  body: {
    marks: scatter(view, at, (i) => {
      const r = BEADS[i]![3];
      return (
        oval(0, 0.7, r + 0.5, r * 1.06 + 0.5, deep(p.c.body), 0.75) +
        oval(0, 0, r, r * 1.06, "#c9eeff") +
        oval(-r * 0.3, -r * 0.36, r * 0.34, r * 0.4, "#ffffff")
      );
    }),
  },
  instead: {
    top: sprig(p, view, {
      y: 35,
      // Cupped: they stand up round the drop, their tips turned out.
      leaf: (x, y, [long, half], dir) =>
        leaf(p, x + dir, y, {
          long: long * 0.94,
          half: half * 0.96,
          up: 40,
          dir,
          arch: -5,
          w: 1.8,
        }) + (dir > 0 ? put(drop(p, 11.6), x, y - 13.4) : ""),
      middle: (x, y) => {
        const d = `M${x - 9} ${y - 7}Q${x - 6} ${y + 2.6} ${x} ${y + 2.6}Q${x + 6} ${y + 2.6} ${x + 9} ${y - 7}Q${x + 4} ${y - 1.6} ${x} ${y - 5}Q${x - 4} ${y - 1.6} ${x - 9} ${y - 7}Z`;
        return fill(d, lit(p.c.accent, 0.3)) + stroke(d, p.line, 1.5);
      },
    }),
  },
});
export const morningDew: SkinLook = { draw };
