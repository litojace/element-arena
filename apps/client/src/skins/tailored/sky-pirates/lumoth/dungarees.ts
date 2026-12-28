import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, seam, stitches } from "../../folds";
import { FRONT } from "../../nova-vanguard/kit/cuts";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { buttonOn } from "../kit/gold";
import { CANVAS, INK, JERSEY, STRIPE } from "./cloth";

const WAIST = 145,
  BIB = 127;
const at = (on: Drape, u: number, v: number): Pt => {
  const { x, y } = on.spot(Math.max(-0.99, Math.min(0.99, u)), v);
  return [x, y];
};
/** The trousers' waist, up the bib in front; straight round behind. */
const canvas = (k: Kit, on: Drape, dir: RedesignView, c: number) => {
  const round = on.along(WAIST),
    foot = smooth([...on.along(168)].reverse(), false).replace("M", "L");
  const half = 0.52;
  const top =
    dir === "up"
      ? smooth(round, false)
      : `M${at(on, -0.99, WAIST).join(" ")}L${at(on, c - half - 0.1, WAIST).join(" ")}${smooth([at(on, c - half, BIB), at(on, c, BIB), at(on, c + half, BIB)], false).replace("M", "L")}L${at(on, c + half + 0.1, WAIST).join(" ")}L${at(on, 0.99, WAIST).join(" ")}`;
  const pocket = (u: number, v: number, wide: number, tall: number) => {
    const d = `${smooth([at(on, u - wide, v), at(on, u, v), at(on, u + wide, v)], false)}L${at(on, u + wide * 0.94, v + tall).join(" ")}L${at(on, u, v + tall + 2).join(" ")}L${at(on, u - wide * 0.94, v + tall).join(" ")}Z`;
    return (
      flat(d, CANVAS.light, 0.28) +
      line(d, CANVAS.deep, 1.5, 0.85) +
      line(
        smooth([at(on, u - wide, v), at(on, u, v), at(on, u + wide, v)], false),
        CANVAS.light,
        1.4,
        0.9,
      )
    );
  };
  return k.cut(
    k.form(
      `${top}${foot}Z`,
      clothFill(k, "canvas", CANVAS, [70, 128, 130, 160]),
      line(on.level(WAIST + 2.6), CANVAS.deep, 1.5, 0.8) +
        stitches(on.level(WAIST + 5), "#ffe3a0", 1.2, 2.2) +
        (dir === "up"
          ? pocket(-0.42, 151, 0.22, 7) + pocket(0.42, 151, 0.22, 7)
          : pocket(c, 132, 0.26, 7.4) +
            stitches(
              on.level(BIB + 2.4, c - half, c + half),
              "#ffe3a0",
              1.2,
              2.2,
            )) +
        (dir === "up" ? "" : seam(on.down(c, 152, 162), CANVAS, 1.5)) +
        fold(k, "cv", on.down(0.8, 148, 168), 6, CANVAS, { depth: 0.6 }),
    ),
    SHIRT.shape[sideOf(dir)],
  );
};
/** Straps over both shoulders, crossed behind. */
const straps = (on: Drape, dir: RedesignView, c: number) => {
  const run = (d: string) =>
    line(d, INK, 8.4) +
    line(d, CANVAS.base, 5.2) +
    line(d, CANVAS.light, 1.1, 0.8);
  if (dir === "up")
    return (
      run(
        smooth(
          [at(on, 0.62, 106), at(on, 0.1, 128), at(on, -0.42, WAIST)],
          false,
        ),
      ) +
      run(
        smooth(
          [at(on, -0.62, 106), at(on, -0.1, 128), at(on, 0.42, WAIST)],
          false,
        ),
      ) +
      buttonOn(on, INK, -0.42, WAIST + 1, 2.4) +
      buttonOn(on, INK, 0.42, WAIST + 1, 2.4)
    );
  return ([-1, 1] as const)
    .map(
      (way) =>
        run(
          smooth(
            [at(on, c + way * 0.62, 106), at(on, c + way * 0.44, BIB + 2)],
            false,
          ),
        ) + buttonOn(on, INK, c + way * 0.42, BIB + 3, 2.6),
    )
    .join("");
};
export const dungarees = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = FRONT[dir];
  return (
    seat(k, dir, CANVAS) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: JERSEY,
      ink: INK,
      sewnOn: () =>
        [116, 124, 132, 140].map((v) => line(on.level(v), STRIPE, 3)).join(""),
    }) +
    k.cut(
      canvas(k, on, dir, c) + straps(on, dir, c),
      SHIRT.shape[sideOf(dir)],
    ) +
    line(SHIRT.shape[sideOf(dir)], INK, 2.1) +
    standCollar(k, dir, {
      cloth: JERSEY,
      lining: STRIPE,
      edge: STRIPE,
      tall: 8,
      gap: 7,
    })
  );
};
