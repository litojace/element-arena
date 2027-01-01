import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, fill, lit, oval, stroke } from "../../kit";
import { quiff, QUIFF, wholeCoat } from "../../quillpup-coat";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { drips } from "./mane";

const MILK = "#c98a57";
const SUGAR = ["#ffd9e4", "#fff3cf", "#f2c14e"] as const;
/** Sugar strands on the glaze. */
const strands = (at: readonly (readonly [number, number, number])[]) =>
  at
    .map(([x, y, turn], i) =>
      put(stroke("M-1.3 0H1.3", SUGAR[i % 3]!, 1.5), x, y, { turn }),
    )
    .join("");
/** Glaze running over a shape: its edge, its light. */
const glaze = (p: BodyPaint, d: string) =>
  fill(d, p.c.accent) + stroke(d, deep(p.c.accent), 1.2);
const BROW: Partial<Record<BodyView, string>> = {
  front: drips(45, [
    [71, 13, 2.6],
    [63, 3, 2.4],
    [50, 5, 2.6],
    [37, 3, 2.4],
    [29, 11, 2.6],
  ]),
  front3q: drips(45, [
    [70, 11, 2.6],
    [62, 15, 2.6],
    [54, 2, 2.2],
    [39.4, 5, 2.4],
    [28, 5, 2],
  ]),
  side: drips(45, [
    [63, 9, 2.6],
    [54, 13, 2.6],
    [45, 2, 2.2],
    [31, 3, 2],
  ]),
};
/** Cocoa: dark chocolate quills dipped in milk, the glaze running over its brow. */
const draw: LookDraw = (p, view) => {
  const behind = view === "back" || view === "back3q";
  const brow = BROW[view];
  const at = behind ? undefined : QUIFF[view as keyof typeof QUIFF];
  const x = view === "back3q" ? 52 : 50;
  const run = drips(46, [
    [72, 7, 3],
    [63, 15, 3.4],
    [54, 6, 3],
    [45, 18, 3.6],
    [36, 8, 3],
    [28, 12, 2.6],
  ]);
  return {
    body: {
      marks: brow && glaze(p, brow),
      quills:
        wholeCoat(p, view, () => MILK) +
        (behind
          ? put(
              `<clipPath id="${p.id("c-dip")}"><path d="M25.4 55A24.6 25.6 0 0 1 74.6 55V90H25.4Z"/></clipPath><g clip-path="url(#${p.id("c-dip")})">${glaze(p, run)}</g>` +
                stroke(
                  "M33 42Q38 33 47 31.4",
                  lit(p.c.accent, 0.9),
                  2.6,
                  0.75,
                ) +
                stroke(
                  "M43.6 52V59M61.6 50V56",
                  lit(p.c.accent, 0.8),
                  1.4,
                  0.7,
                ) +
                strands([
                  [38, 45, 30],
                  [48, 38, -40],
                  [58, 34, 20],
                  [66, 42, -60],
                  [56, 45, 70],
                  [45, 52, 80],
                  [30, 50, -30],
                  [63, 53, 10],
                ]),
              x - 50,
              0,
            )
          : ""),
      quiff:
        at &&
        quiff(
          p,
          at.dx,
          at.k,
          stroke(
            "M34 38Q40 34 44 34M50 30Q54 29 57 30.4",
            lit(p.c.accent, 0.9),
            2,
            0.7,
          ) + oval(62, 36, 2.6, 1.4, lit(p.c.accent, 0.9), 0.5, 20),
        ) +
          strands(
            [
              [36, 41, 40],
              [44, 37, -30],
              [52, 33.6, 60],
              [57, 41, -10],
              [65, 38, 35],
            ].map(
              ([a, b, c]) => [50 + at.dx + (a! - 50) * at.k, b!, c!] as const,
            ),
          ),
    },
  };
};
export const cocoa: SkinLook = { draw };
