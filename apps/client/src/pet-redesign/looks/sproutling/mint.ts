import type { BodyPaint } from "../../../pets/pet-bodies";
import { f, fill, lit, stroke } from "../../kit";
import { sprig } from "../../leaf";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { gore } from "./wrap";

/** A crinkled mint leaf from its foot at (0, 0) along x, its edge scalloped. */
function mintLeaf(p: BodyPaint, l: number, h: number) {
  const c = p.c.accent;
  // Where its edge's notches are: along it, out from it.
  const NOTCH = [
    [0.2, 0.72],
    [0.42, 0.98],
    [0.64, 0.9],
    [0.84, 0.56],
    [1, 0],
  ] as const;
  const edge = (dir: 1 | -1) =>
    NOTCH.map(([x, y], i) => {
      const [a, b] = NOTCH[i - 1] ?? [0, 0];
      const out = i === NOTCH.length - 1 ? 0.16 : 0.42;
      return `Q${f(l * ((a + x) / 2 - 0.03))} ${f(dir * h * ((b + y) / 2 + out))} ${f(l * x)} ${f(dir * h * y)}`;
    }).join("");
  const top = `M0 0${edge(-1)}`,
    low = `M0 0${edge(1)}`;
  const veins = NOTCH.slice(0, 3)
    .map(
      ([x, y]) =>
        `M${f(l * (x - 0.08))} 0Q${f(l * x)} ${f(-h * y * 0.4)} ${f(l * (x + 0.05))} ${f(-h * y * 0.74)}M${f(l * (x - 0.08))} 0Q${f(l * x)} ${f(h * y * 0.4)} ${f(l * (x + 0.05))} ${f(h * y * 0.74)}`,
    )
    .join("");
  return (
    fill(`${top}Z`, lit(c, 0.42)) +
    fill(`${low}Z`, lit(c, 0.12)) +
    stroke(`M${f(l * 0.06)} 0H${f(l * 0.88)}`, lit(c, 0.8), 1.2) +
    stroke(veins, lit(c, 0.72), 0.9, 0.9) +
    stroke(top + low, p.line, 1.8)
  );
}
/** Its peppermint stripes: where round it, how wide (degrees). */
const STRIPES = [0, 45, 90, 135, 180, 225, 270, 315].map((lon) => lon + 22.5);

/** Mint Bud: four crinkled leaves in a cross, a peppermint's pale stripes. */
const draw: LookDraw = (p, view) => ({
  body: {
    marks: STRIPES.map((lon) =>
      fill(gore(view, lon - 9, lon + 9), "#ffffff", 0.62),
    ).join(""),
  },
  instead: {
    top: sprig(p, view, {
      y: 34,
      leaf: (x, y, [long, half, up], dir) =>
        // The one behind stands up first, then the two at the sides.
        (dir < 0 ? put(mintLeaf(p, 26, 8.6), x, y, { turn: -90 }) : "") +
        put(
          put(mintLeaf(p, long * 0.98, half * 1.02), 0, 0, { turn: -up + 18 }),
          x,
          y,
          { sx: dir, sy: 1 },
        ),
      // The one in front folds toward us: its tip and its two sides.
      middle: (x, y) => {
        const d = `M${x} ${y + 3.4}Q${x - 3.4} ${y + 2.6} ${x - 5} ${y - 1}Q${x - 8} ${y - 3.4} ${x - 6} ${y - 6.4}Q${x - 3} ${y - 9.4} ${x} ${y - 7.4}Q${x + 3} ${y - 9.4} ${x + 6} ${y - 6.4}Q${x + 8} ${y - 3.4} ${x + 5} ${y - 1}Q${x + 3.4} ${y + 2.6} ${x} ${y + 3.4}Z`;
        return (
          fill(d, lit(p.c.accent, 0.52)) +
          stroke(
            `M${x} ${y - 6}V${y + 1}M${x} ${y - 3.4}l-3.4 -1.4M${x} ${y - 3.4}l3.4 -1.4`,
            lit(p.c.accent, 0.9),
            1.1,
          ) +
          stroke(d, p.line, 1.6)
        );
      },
    }),
  },
});
export const mint: SkinLook = { draw };
