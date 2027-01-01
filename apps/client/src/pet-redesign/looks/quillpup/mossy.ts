import type { BodyPaint } from "../../../pets/pet-bodies";
import { deep, lit, oval, stroke } from "../../kit";
import { quiff, QUIFF, wholeCoat } from "../../quillpup-coat";
import { cloud, put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { among, isBehind } from "./mane";

/** A cushion of moss, tufted. */
const cushion = (p: BodyPaint, r: number) => {
  const c = p.c.body;
  return (
    cloud(
      [
        [-r * 0.7, r * 0.16, r * 0.62],
        [r * 0.7, r * 0.2, r * 0.58],
        [0, -r * 0.24, r * 0.8],
        [0, r * 0.4, r * 0.62],
      ],
      p.line,
      deep(c),
      1.3,
    ) +
    oval(-r * 0.2, -r * 0.4, r * 0.62, r * 0.46, lit(c, 0.4)) +
    oval(r * 0.66, r * 0.02, r * 0.34, r * 0.26, lit(c, 0.3)) +
    oval(-r * 0.74, 0, r * 0.36, r * 0.26, lit(c, 0.3)) +
    stroke(
      `M${-r * 0.3} ${-r * 0.1}v1.6M${r * 0.2} ${r * 0.2}v1.6M${-r * 0.5} ${r * 0.4}v1.4`,
      deep(deep(c)),
      1,
      0.7,
    )
  );
};
/** One tiny white flower on a stalk. */
const flower = (p: BodyPaint) =>
  stroke("M0 1V-5", p.line, 3) +
  stroke("M0 1V-5", lit(p.c.body, 0.3), 1.5) +
  [0, 72, 144, 216, 288]
    .map((turn) =>
      put(
        `<ellipse cy="-2.6" rx="1.8" ry="2.4" fill="#fffdf4" stroke="${p.line}" stroke-width=".9"/>`,
        0,
        -7,
        { turn },
      ),
    )
    .join("") +
  `<circle cy="-7" r="1.6" fill="${p.c.trim}"/>`;
/** A clover of three leaves. */
const clover = (p: BodyPaint) =>
  [-60, 60, 180]
    .map((turn) =>
      put(
        `<path d="M0 0C-3.6 -2 -3.4 -6 -1.2 -6Q0 -6 0 -4.8Q0 -6 1.2 -6C3.4 -6 3.6 -2 0 0Z" fill="${lit(p.c.body, 0.5)}" stroke="${p.line}" stroke-width=".9" stroke-linejoin="round"/>`,
        0,
        0,
        { turn },
      ),
    )
    .join("");
const AT = [
  [84, 52],
  [-92, 14],
  [104, 2],
  [-112, 58],
  [168, 34],
  [214, -8],
  [142, -16],
] as const;
/** Mossy: it slept so long that its bark-brown quills grew moss. */
const draw: LookDraw = (p, view) => {
  const bark = { ...p, c: { ...p.c, accent: "#7b5b3d", belly: "#e7d3ab" } };
  const at = isBehind(view) ? undefined : QUIFF[view as keyof typeof QUIFF];
  return {
    body: {
      quills:
        wholeCoat(bark, view) +
        among(
          view,
          AT,
          (i) =>
            cushion(p, [5, 4, 4.4, 4.2, 7.2, 4.8, 4][i]!) +
            (i === 4
              ? put(flower(p), 2.4, -4)
              : i === 5
                ? put(clover(p), 0, -2)
                : ""),
        ),
      // Bark too, a cushion of moss gone to sleep on it.
      quiff:
        at &&
        quiff(bark, at.dx, at.k, "", bark.c.accent) +
          put(
            cushion(p, 5.8) + put(flower(p), 1, -0.6, { sx: 0.8 }),
            50 + at.dx + 1,
            30,
            {
              sx: at.k,
              sy: 1,
            },
          ),
    },
  };
};
export const mossy: SkinLook = { draw };
