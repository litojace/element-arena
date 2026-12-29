import { dot, line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { seam } from "../../folds";
import { foldedSleeves } from "../../folded-sleeves";
import { shirtCollar } from "../../neon-campus/props/shirt-collar";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { CREAM, INK, STRIPE } from "./cloth";
import { paperHat } from "./paper-hat";

const sleeves = foldedSleeves({
  cut: {
    fabric: CREAM,
    ink: INK,
    ease: [2.6, 3, 3.6],
    cuff: { fabric: STRIPE, share: 0.2, line: STRIPE.light },
    // The stripes run down the sleeve as they do down the coat.
    worn: (spots) =>
      line(
        [-0.5, 0.5]
          .map((by) =>
            smooth(
              spots.map(({ x, y, dx, dy, half }) => [
                x - dy * half * by,
                y + dx * half * by,
              ]),
              false,
            ),
          )
          .join(""),
        STRIPE.base,
        2.6,
      ),
  },
  wrist: 0.62,
  span: [70, 122, 132, 148],
  shade: [112, 130],
});
const COAT = cutTo({ hem: 160, wide: [34.6, 33.4] });
const stripes = (on: Drape) =>
  line(
    [-0.86, -0.6, -0.34, -0.1, 0.14, 0.38, 0.64, 0.88]
      .map((u) => smooth(on.down(u, 106, 168), false))
      .join(""),
    STRIPE.base,
    3,
  );
const button = dot(0, 0, 2.9, 2.9, INK) + dot(0, 0, 1.9, 1.9, STRIPE.light);
const coat = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: COAT,
    cloth: CREAM,
    ink: INK,
    woven: (_, on) => stripes(on),
    sewnOn: (_, on) =>
      line(on.level(159), CREAM.deep, 5) +
      line(on.level(159.4), CREAM.base, 3.6) +
      (dir === "up"
        ? line(on.level(141, -0.5, 0.5), INK, 6.4) +
          line(on.level(141, -0.5, 0.5), CREAM.base, 4.2)
        : seam(on.down(frontOf(dir) + 0.02, 112, 166), CREAM, 1.8) +
          // Clear of the chestnut it holds.
          [128, 156]
            .map((v) => sewn(button, on.spot(frontOf(dir) + 0.1, v)))
            .join("")),
  }) + shirtCollar(k, dir, STRIPE);

/**
 * Pyranda "Street Vendor": a striped market coat with red cuffs and collar,
 * and a hat folded out of paper.
 */
export const PYRANDA: TailoredCostume = {
  overTail: { hem: [160, 165], longer: 3 },
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: { over: (k) => coat(k, dir) },
      flame: { keep: "", over: (k) => paperHat(k, dir) },
    };
  },
};
