import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, fill, form, lit, oval, shade, stroke } from "../../kit";
import { put } from "../around";
import { HAT_AT } from "../../quillpup-place";
import type { LookDraw, SkinLook } from "../look";
import { BACK_SIGN, isBehind } from "./mane";

const FELT = "#a9743f";
/** A wide hat gone soft in the sun, a bite out of its brim: (0, 0) where it sits. */
const hat = (p: BodyPaint, view: BodyView) => {
  const crown =
    "M-19 1C-20.4 -9 -18.6 -18 -11 -21.4Q-4 -17.6 0.6 -17.6Q5 -17.6 11 -21.4C18.6 -18 20.4 -9 19 1Q0 6 -19 1Z";
  const brim =
    "M-35 -2.6C-32.6 -8 -25 -5.4 -18.6 -2.4Q0 3 18.6 -2.4C21 -3.6 23.6 -4.8 25.6 -5.6Q25.4 -2.4 28.4 -2.6Q29 0.6 32.4 -1L35 -1.4C34 4.6 18 8 0 8C-18 8 -34 5 -35 -2.6Z";
  return (
    form(
      p,
      `crown-${view}`,
      crown,
      lit(FELT, 0.16),
      shade([-6, -10, 20, 20], deep(FELT), 0.6) +
        stroke(
          "M-9 -18.6Q-5 -12 -7 -6M9 -18.6Q6 -12 8 -6",
          deep(FELT),
          1.6,
          0.7,
        ) +
        fill("M-22 -7Q0 -1.4 22 -7V2Q0 7 -22 2Z", deep(deep(FELT))) +
        // Sand in its folds.
        stroke("M-14 -15Q-12 -18 -10 -18.6", "#ffe9bf", 2, 0.8),
      { w: 1.9 },
    ) +
    (isBehind(view)
      ? ""
      : put(
          `<circle r="2.6" fill="#e8c06a" stroke="${p.line}" stroke-width="1.2"/>` +
            oval(-0.7, -0.8, 0.8, 0.6, "#fff", 0.9),
          { front: 0, front3q: -7, side: -13 }[view as "front"],
          { front: 0, front3q: -0.6, side: -2.6 }[view as "front"],
          {
            sx: { front: 1, front3q: 0.84, side: 0.6 }[view as "front"],
            sy: 1,
          },
        )) +
    // The bite is out of its left side, from behind too.
    put(
      form(
        p,
        `brim-${view}`,
        brim,
        FELT,
        fill("M-36 3Q0 11 36 1V10H-36Z", deep(FELT), 0.5) +
          stroke(
            "M-32 -2.4C-26 1 -12 3.4 0 3.4S22 2 26 -0.6",
            lit(FELT, 0.8),
            1.2,
            0.7,
          ),
        { w: 1.9 },
      ),
      0,
      0,
      { sx: isBehind(view) ? -1 : 1, sy: 1 },
    )
  );
};
const HAT: Record<BodyView, readonly [number, number, number]> = {
  front: [50, 39.6, 0.92],
  front3q: [48, 40.4, 0.91],
  side: [48, 40.6, 0.87],
  back3q: [52, 36, 0.9],
  back: [50, 36, 0.94],
};
const DOTS = "#ffe3c2";
/** The bandana loose at its neck. */
const SCARF: Partial<
  Record<BodyView, { d: string; roll: string; dots: string }>
> = {
  front: {
    d: "M32 74Q50 81 68 74L64 80Q58 89 50 91.4Q42 89 36 80Z",
    roll: "M31.6 74.6Q50 83 68.4 74.6",
    dots: "M42 82.6h.1M50 86h.1M58 82.6h.1",
  },
  front3q: {
    d: "M31 74.6Q44 81 63 73.6L56 81Q48 90 40.4 90Q34 87 32.6 81Z",
    roll: "M30.6 75Q44 82.6 63.6 74",
    dots: "M37.4 83h.1M43.6 86h.1M50 82h.1",
  },
  side: {
    d: "M31 75Q42 81 60 72.6L50 82Q42 88 35 86Q31.6 82 31 75Z",
    roll: "M30.6 75.4Q42 82.4 60.6 72.8",
    dots: "M36.6 82.6h.1M43 82.4h.1",
  },
};
const cloth = (p: BodyPaint, view: BodyView) => {
  const s = SCARF[view];
  if (!s) return "";
  const red = p.c.trim;
  return (
    form(
      p,
      `scarf-${view}`,
      s.d,
      red,
      shade([45, 76, 18, 12], deep(red), 0.5) + stroke(s.dots, DOTS, 2.3),
      {
        w: 1.8,
      },
    ) +
    stroke(s.roll, p.line, 6) +
    stroke(s.roll, lit(red, 0.22), 3.4)
  );
};
/** Behind it is tied: a fat knot, two ends in the wind. */
const knot = (p: BodyPaint) => {
  const red = p.c.trim;
  const end = (n: number, d: string, dots: string) =>
    form(
      p,
      `end-${n}`,
      d,
      red,
      stroke(dots, DOTS, 2.2) + shade([-6, 4, 16, 12], deep(red), 0.4),
      { w: 1.8 },
    );
  const roll = "M-24 -4.4Q-12 1 0 1T24 -4.4";
  return (
    stroke(roll, p.line, 8) +
    stroke(roll, lit(red, 0.14), 5.2) +
    end(
      0,
      "M-1 1C-8 4 -14 10 -16 18L-8.6 15.4L-5 20C-3 13 -1 8 2 4Z",
      "M-8 9.4h.1M-9.6 14h.1",
    ) +
    end(
      1,
      "M1 1C8 3 15 7 20 13L12.4 13.4L10.4 19.4C6 14 2 9 -2 4Z",
      "M8 8h.1M10.4 12.6h.1",
    ) +
    `<ellipse cy="1.4" rx="5.4" ry="4.8" fill="${lit(red, 0.2)}" stroke="${p.line}" stroke-width="1.8"/>` +
    stroke("M-2 -0.4Q0 1.6 -0.6 4M2.4 -0.2Q1.6 2 2.2 3.6", deep(red), 1.2)
  );
};
/** Desert Bandit: a sun-worn hat, a bandana loose at its neck. */
const draw: LookDraw = (p, view) => {
  const [x, y, k] = HAT[view];
  const top = put(hat(p, view), x, y, { sx: k, turn: isBehind(view) ? 3 : -3 });
  if (isBehind(view))
    return {
      on: {
        quills:
          put(knot(p), BACK_SIGN[view].x, 64, {
            sx: BACK_SIGN[view].sx,
            sy: 1,
          }) + top,
      },
    };
  return {
    body: { hat: true },
    // Under the brim.
    instead: view === "side" ? {} : { earL: "", earR: "" },
    hat: top,
    on: { body: cloth(p, view) },
  };
};
export const bandit: SkinLook = { draw, hatAt: HAT_AT };
