import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { leaf, sprig } from "../../leaf";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { scatter } from "./wrap";

/** The dimples of its peel, all round it. */
const PORES = [58, 36, 14, -8, -30].flatMap((lat, row) =>
  Array.from(
    { length: [6, 9, 11, 11, 9][row]! },
    (_, i, n = [6, 9, 11, 11, 9][row]!) =>
      [((i + (row % 2) / 2) * 360) / n, lat + ((i * 7) % 5) - 2] as const,
  ),
);
/** A slice of lemon, (0, 0) its middle. */
function slice(p: BodyPaint, r: number) {
  const c = p.c.body;
  const wedge = `M0 -${f(r * 0.1)}L${f(-r * 0.27)} ${f(-r * 0.6)}Q0 ${f(-r * 0.86)} ${f(r * 0.27)} ${f(-r * 0.6)}Z`;
  return (
    `<circle r="${r}" fill="${deep(c)}" stroke="${p.line}" stroke-width="1.7"/>` +
    `<circle r="${f(r * 0.86)}" fill="#fffbe6"/>` +
    [0, 60, 120, 180, 240, 300]
      .map((turn) =>
        put(
          fill(wedge, "#ffd21f") +
            stroke(`M0 ${f(-r * 0.3)}V${f(-r * 0.58)}`, "#fff3a6", 0.9),
          0,
          0,
          { turn },
        ),
      )
      .join("") +
    stroke(
      `M${f(-r * 0.66)} ${f(-r * 0.5)}A${f(r * 0.83)} ${f(r * 0.83)} 0 0 1 ${f(-r * 0.1)} ${f(-r * 0.82)}`,
      "#ffffff",
      1.2,
      0.9,
    )
  );
}
/** The lemon's nub, where the others' root curls. */
function nub(p: BodyPaint, view: BodyView) {
  if (view === "front") return undefined;
  const from = view === "back" || view === "back3q";
  const x = view === "back" ? 50 : 60;
  return form(
    p,
    "nub",
    from
      ? `M${x - 7} 79Q${x - 5} 73.4 ${x} 72.6Q${x + 5} 73.4 ${x + 7} 79Q${x + 5} 84.6 ${x} 84.8Q${x - 5} 84.6 ${x - 7} 79Z`
      : "M69 66Q76 68 79 72.4Q81.6 74.4 80.6 77.4Q79.6 80 76 79.6Q71 81 66 80Z",
    lit(p.c.body, 0.1),
    from
      ? oval(x, 79.2, 2.6, 2.2, deep(p.c.body), 0.75)
      : oval(74, 78.6, 4.4, 1.8, deep(p.c.body), 0.5, -8),
    { w: 1.6 },
  );
}

/** Lemon Zest: a lemon with one glossy leaf, and a slice for the other. */
const draw: LookDraw = (p, view) => ({
  body: {
    marks: scatter(
      view,
      PORES,
      () =>
        oval(0, 0, 1.15, 0.9, deep(p.c.body), 0.6) +
        oval(0.2, 0.8, 0.9, 0.4, "#ffffff", 0.7),
    ),
    tail: nub(p, view),
  },
  instead: {
    top: sprig(p, view, {
      y: 34,
      leaf: (x, y, [long, half, up], dir) =>
        dir < 0
          ? leaf(p, x, y, { long, half, up, dir, arch: 5.6, w: 1.8 })
          : put(slice(p, 11.4), x + long * 0.44, y - 11.6, {
              turn: 14,
              sx: long / 29,
              sy: 1,
            }),
      middle: (x, y) =>
        fill(
          `M${x - 4} ${y + 1}Q${x} ${y - 5} ${x + 4} ${y + 1}Q${x} ${y + 3.4} ${x - 4} ${y + 1}Z`,
          lit(p.c.accent, 0.2),
        ) +
        stroke(
          `M${x - 4} ${y + 1}Q${x} ${y - 5} ${x + 4} ${y + 1}Q${x} ${y + 3.4} ${x - 4} ${y + 1}Z`,
          p.line,
          1.3,
        ),
    }),
  },
});
export const lemon: SkinLook = { draw };
