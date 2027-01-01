import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, lit, oval, stroke } from "../../kit";
import { CROWN } from "../../leaf";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { scatter } from "./wrap";

const STEM = "#7fae72";

/** A spike of lavender standing on (0, 0), `rows` of florets up it. */
function spike(p: BodyPaint, h: number, rows: number) {
  const c = p.c.accent;
  const each = Array.from({ length: rows }, (_, i) => {
    const t = i / (rows - 1);
    return { y: -(h * 0.3 + t * h * 0.62), r: 4 - t * 1.3, i };
  });
  const florets = (grow: number, paint: (i: number, k: number) => string) =>
    each
      .map(({ y, r, i }) =>
        [-1, 1, 0]
          .map((k) =>
            oval(
              k * r * 0.86,
              y - (k ? 0.8 : 0),
              (k ? r * 0.8 : r * 0.72) + grow,
              r * 0.94 + grow,
              paint(i, k),
              1,
              k * 34,
            ),
          )
          .join(""),
      )
      .join("");
  const tip = (grow: number, paint: string) =>
    oval(0, -h * 0.92 - 3.2, 2 + grow, 2.8 + grow, paint);
  return (
    stroke(`M0 1V${f(-h * 0.4)}`, p.line, 3.8) +
    stroke(`M0 1V${f(-h * 0.4)}`, STEM, 2.1) +
    // One outline round them all, then the florets over it.
    florets(1.5, () => p.line) +
    tip(1.5, p.line) +
    tip(0, lit(c, 0.5)) +
    florets(0, (i, k) =>
      k ? mix(c, deep(c), i % 2 ? 0.15 : 0.4) : lit(c, i % 2 ? 0.52 : 0.38),
    ) +
    each
      .map(({ y, r }) => oval(-0.8, y - r * 0.4, 1, 0.8, "#ffffff", 0.8))
      .join("")
  );
}
/** Florets fallen on its coat: three petals each. */
const FALLEN = [
  [70, 26, 10],
  [-74, 30, 50],
  [108, -14, 80],
  [-112, -18, 20],
  [146, 32, 40],
  [180, 4, 0],
  [-146, 36, 70],
  [150, -28, 60],
  [-152, -30, 30],
] as const;
/** A puff for a tail. */
function puff(p: BodyPaint, view: BodyView) {
  if (view === "front") return undefined;
  const from = view === "back" || view === "back3q";
  const [x, y] = from ? [view === "back" ? 50 : 60, 78.4] : [75.4, 76.6];
  const balls = [0, 72, 144, 216, 288].map((a) => [
    x + 3.8 * Math.sin((a * Math.PI) / 180),
    y - 3.6 * Math.cos((a * Math.PI) / 180),
  ]);
  const all = (grow: number, c: string) =>
    balls.map(([bx, by]) => oval(bx!, by!, 3.8 + grow, 3.6 + grow, c)).join("");
  return (
    all(1.5, p.line) +
    all(0, lit(p.c.body, 0.62)) +
    oval(x, y + 1.6, 4.6, 3.6, lit(p.c.body, 0.3), 0.6) +
    oval(x - 1.6, y - 2.4, 2.2, 1.6, "#ffffff", 0.9)
  );
}

/** Lavender Puff: three spikes in flower, and a puff of a tail. */
const draw: LookDraw = (p, view) => {
  const { x } = CROWN[view];
  const near = view === "side" ? 0.7 : 1;
  return {
    body: {
      marks: scatter(
        view,
        FALLEN,
        () =>
          [0, 120, 240]
            .map((turn) =>
              put(oval(0, -2, 1.5, 2.2, p.c.accent, 0.62), 0, 0, { turn }),
            )
            .join("") + oval(0, 0, 0.9, 0.9, "#fff6d0"),
      ),
      tail: puff(p, view),
    },
    instead: {
      top: `<g class="pet-sprout">${put(spike(p, 23, 4), x - 1, 39.6, { turn: -34 * near })}${put(spike(p, 23, 4), x + 1, 39.6, { turn: 34 * near })}${put(spike(p, 29, 5), x, 40)}</g>`,
    },
  };
};
export const lavender: SkinLook = { draw };
