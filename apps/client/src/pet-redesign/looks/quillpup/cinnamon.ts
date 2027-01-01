import type { BodyPaint } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, lit, oval, stroke } from "../../kit";
import { quiff, QUIFF, wholeCoat } from "../../quillpup-coat";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { BACK_SIGN, isBehind } from "./mane";

const DOUGH = "#f0b878";
const ICING = "#fffaf0";
/** A spiral from its heart out to `r`. */
const spiral = (r: number, turns: number) => {
  const n = Math.round(turns * 14);
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2 - 1.2,
      q = r * (0.08 + 0.92 * (i / n));
    return `${f(Math.cos(a) * q)} ${f(Math.sin(a) * q)}`;
  });
  return `M${pts.join("L")}`;
};
/** A cinnamon roll, (0, 0) its middle, iced. */
const roll = (p: BodyPaint, r: number, turns: number) =>
  `<circle r="${r}" fill="${DOUGH}" stroke="${p.line}" stroke-width="1.8"/>` +
  oval(-r * 0.16, -r * 0.18, r * 0.74, r * 0.7, lit(DOUGH, 0.6), 0.6) +
  stroke(spiral(r * 0.92, turns), mix(p.c.accent, p.c.body, 0.4), r * 0.17);
/** Icing trickled across it. */
const icing = (d: string, w: number) =>
  stroke(d, "#e2c4a2", w + 1.2, 0.8) + stroke(d, ICING, w);
/** Cinnamon: a roll at its brow and one big one on its back. */
const draw: LookDraw = (p, view) => {
  const at = isBehind(view) ? undefined : QUIFF[view as keyof typeof QUIFF];
  return {
    body: {
      quills:
        wholeCoat(p, view, (row, i) => ((row + i) % 2 ? ICING : DOUGH)) +
        (isBehind(view)
          ? put(
              roll(p, 18.6, 3) +
                icing(
                  "M-15 -7Q-9 -13 -5 -6T4 -9T14 -7M-14 4Q-7 -1 -2 5T8 3T15 5",
                  2.6,
                ) +
                oval(-9, -12, 3, 1.4, "#fff", 0.7, -30),
              BACK_SIGN[view].x,
              51,
              { sx: BACK_SIGN[view].sx, sy: 1 },
            )
          : ""),
      quiff:
        at &&
        quiff(
          p,
          at.dx,
          at.k,
          stroke("M28 44Q34 34 41 39T54 33T72 38", deep(p.c.accent), 1.2, 0.6),
        ) +
          put(
            roll(p, 7.4, 2) + icing("M-5.6 -2.6Q-2 -6 0 -2T5.6 -2.4", 1.9),
            50 + at.dx,
            35.4,
            { sx: at.k, sy: 1 },
          ),
    },
  };
};
export const cinnamon: SkinLook = { draw };
