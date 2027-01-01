import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, f, fill, lit, oval, stroke } from "../../kit";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { domeOf, overDome } from "./dome";

const LEAF = "#6fae4e";
/** Where the cleft runs as it turns: from the stem to the rim. */
const CLEFT: Record<BodyView, string> = {
  front: "M50 28Q44 40 47 76",
  front3q: "M50 28Q33 40 31 76",
  side: "M50 28Q32 34 22 60",
  back3q: "M50 28Q57 44 56 78",
  back: "M50 28Q45 48 49 80",
};
const stem = (p: BodyPaint) => {
  const leaf = "M1 -5C5 -14 15 -16 23 -11C20 -3 10 0 1 -5Z";
  return (
    fill(leaf, LEAF) +
    fill("M1 -5Q12 -8 23 -11C20 -3 10 0 1 -5Z", deep(LEAF), 0.5) +
    stroke("M2 -5Q11 -8 20 -10.4", lit(LEAF, 0.7), 1.2) +
    stroke(leaf, p.line, 1.7) +
    stroke("M0 3Q-1 -4 -4 -9", p.line, 6) +
    stroke("M0 3Q-1 -4 -4 -9", "#a5744a", 3) +
    stroke("M-1.4 -2Q-2.2 -5.6 -4.2 -8.6", "#d6a878", 1, 0.9)
  );
};

/** Plum: one ripe fruit, its cleft and its bloom, a stem and a leaf on top. */
const draw: LookDraw = (p, view) => {
  const { x, top } = domeOf(view);
  const skin = lit(p.c.accent, 0.16);
  return {
    body: {
      shell: {
        dome: skin,
        smooth: true,
        on: overDome(
          view,
          // The dusty bloom of a fruit nobody has touched.
          oval(36, 46, 17, 14, lit(p.c.body, 0.45), 0.55, -24) +
            oval(68, 58, 12, 12, p.c.body, 0.5, 20) +
            stroke(CLEFT[view], deep(p.c.accent), 5, 0.75) +
            put(stroke(CLEFT[view], lit(p.c.body, 0.4), 1.8, 0.7), 3.4, 0.4) +
            oval(31, 41, 6, 2.8, "#fff", 0.7, -38) +
            [
              [24, 58],
              [62, 38],
              [70, 47],
              [38, 62],
              [77, 62],
            ]
              .map(([a, b]) => oval(a!, b!, 1, 0.9, lit(p.c.trim, 0.2), 0.8))
              .join(""),
        ),
        rim: lit(p.c.body, 0.5),
      },
    },
    on: { body: put(stem(p), x, f(top + 1.4), { sx: 0.92 }) },
  };
};
export const plum: SkinLook = { draw };
