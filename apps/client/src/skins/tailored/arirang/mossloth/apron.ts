import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, TailorView } from "../../types";
import { CANVAS, CLAY, INDIGO, INK } from "./cloth";

/**
 * A potter's apron: a bib on the chest, a skirt to the knee, tied behind; a
 * palm's print and a few splashes of clay dried on it.
 */
const BIB = 119,
  WAIST = 141,
  FOOT = 164;
interface Cut {
  bib: readonly [number, number];
  skirt: readonly [number, number];
  /** Where the clay is: the palm's print, and the splashes. */
  palm: readonly [number, number];
}
const CUT: Record<"down" | "left", Cut> = {
  down: { bib: [-0.42, 0.42], skirt: [-0.74, 0.74], palm: [0.3, 153] },
  left: { bib: [-0.98, -0.2], skirt: [-1, 0.24], palm: [-0.56, 154] },
};
const SPLASHES = [
  [-0.44, 148, 2.2],
  [-0.36, 151.4, 1.1],
  [-0.12, 158, 1.7],
  [0.02, 130, 1.8],
  [0.12, 133.4, 1],
] as const;
/** A paw pressed on the cloth: a pad and three toes. */
const palmPrint = (color: string) =>
  dot(0, 1.4, 3.9, 3.3, color) +
  dot(-3.7, -3.2, 1.5, 1.9, color) +
  dot(0, -4.4, 1.6, 2, color) +
  dot(3.7, -3.2, 1.5, 1.9, color);
const joined = (runs: readonly (readonly Pt[])[]) =>
  `${runs
    .map((run, i) =>
      i ? smooth(run, false).replace("M", "L") : smooth(run, false),
    )
    .join("")}Z`;
export const apron = (k: Kit, on: Drape, dir: TailorView["dir"]) => {
  const strings =
    line(on.level(WAIST), INK, 5.4) +
    line(on.level(WAIST), INDIGO.base, 2.9) +
    line(on.level(WAIST - 0.8), INDIGO.light, 0.9, 0.8);
  // Behind, the garden and the jar are over the knot.
  if (dir === "up") return strings;
  const { bib, skirt, palm } = CUT[dir],
    shape = joined([
      on.along(BIB, ...bib),
      on.down(bib[1], BIB + 6, WAIST),
      on.down(skirt[1], WAIST + 1, FOOT - 3),
      [...on.along(FOOT, skirt[0] * 0.94, skirt[1] * 0.94)].reverse(),
      on.down(skirt[0], FOOT - 3, WAIST + 1),
      on.down(bib[0], WAIST, BIB + 6),
    ]);
  const clay = (u: number) => (dir === "left" ? u - 0.42 : u);
  return (
    k.form(
      shape,
      clothFill(k, "apron", CANVAS, [74, 118, 126, 164]),
      fold(k, "ap0", on.down(skirt[0] * 0.66, WAIST + 2, FOOT + 4), 5, CANVAS, {
        depth: 0.6,
      }) +
        fold(
          k,
          "ap1",
          on.down(skirt[1] * 0.66, WAIST + 2, FOOT + 4),
          -5,
          CANVAS,
          {
            depth: 0.6,
          },
        ) +
        line(on.level(BIB + 3, ...bib), CANVAS.light, 1.1, 0.9) +
        line(on.level(FOOT - 2.4, ...skirt), CANVAS.deep, 1, 0.7) +
        flat(on.band(WAIST + 1, WAIST + 6, ...skirt), CANVAS.deep, 0.35) +
        SPLASHES.map(([u, v, r]) => {
          const { x, y, narrow } = on.spot(clay(u), v);
          return dot(x, y, r * narrow, r, CLAY.dry, 0.95);
        }).join("") +
        sewn(palmPrint(CLAY.wet), on.spot(...palm), 0.95),
    ) + strings
  );
};
