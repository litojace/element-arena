import { flat, line, path, smooth } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { garment, GOWN } from "../alma-mexicana/garment";
import { sewn, type Drape } from "../drape";
import { fabric } from "../fabric";
import { seam } from "../folds";
import { FRONT } from "../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../pair-of-sleeves";
import type { Kit, TailoredCostume } from "../types";
import { acornCap } from "./kit/acorn-cap";
import { roundCollar } from "./kit/round-collar";

const INK = "#3e2a14";
const FLANNEL = fabric("cotton", "#fbf0d4", {
    light: "#fffdf4",
    deep: "#b99260",
  }),
  MOSS = fabric("cotton", "#8fb45a", { light: "#dcf0a4", deep: "#4c6c30" }),
  CUP = fabric("cotton", "#7a4a22", { light: "#cf9150", deep: "#3c1e0c" });
const { front, side } = ARM_POSES.mossloth;
const sleeves = pairOfSleeves(
  {
    fabric: FLANNEL,
    ink: INK,
    ease: [2.8, 4.4, 6],
    cuff: { fabric: MOSS, share: 0.16, line: MOSS.light },
    worn: (spots) =>
      line(
        [-0.5, 0.35]
          .map((by) =>
            smooth(
              spots
                .slice(2)
                .map(({ x, y, half, dx, dy }) => [
                  x - dy * by * half,
                  y + dx * by * half,
                ]),
              false,
            ),
          )
          .join(""),
        MOSS.base,
        2,
      ),
  },
  { front: endingAt(front, 0.58), near: endingAt(side, 0.58) },
);
const stripes = (on: Drape) =>
  line(
    [-0.82, -0.6, -0.38, -0.16, 0.16, 0.38, 0.6, 0.82]
      .map((u) => smooth(on.down(u, 110, 172), false))
      .join(""),
    MOSS.base,
    2.4,
  );
/** A little acorn, sewn on by its cup. */
const acorn =
  path(
    "M-3.4 -.6H3.4Q3.6 4 0 6.6Q-3.6 4 -3.4 -.6Z",
    "#d9984a",
    ` stroke="${INK}" stroke-width="1.6"`,
  ) +
  path(
    "M-4.6 0Q-4.4 -4.6 0 -4.8Q4.4 -4.6 4.6 0Q0 1.4 -4.6 0Z",
    CUP.base,
    ` stroke="${INK}" stroke-width="1.6"`,
  ) +
  flat("M-2 1.6Q-1.8 3.6 -.8 4.6L-.6 1.6Z", "#ffe0a8");
const nightshirt = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: FLANNEL,
    ink: INK,
    woven: (_, on) => stripes(on),
    sewnOn: (_, on) =>
      line(on.level(161.8), MOSS.deep, 5.6, 0.6) +
      line(on.level(162), MOSS.base, 3.8) +
      (dir === "up"
        ? ""
        : seam(on.down(FRONT[dir], 118, 148), FLANNEL, 1.6) +
          [132, 143]
            .map((v) => sewn(acorn, on.spot(FRONT[dir], v), 0.94))
            .join("")),
  }) + roundCollar(k, dir, MOSS);

/**
 * Mossloth "Acorn Nap": a striped flannel nightshirt that buttons with two
 * acorns, and the cup of a third to keep the light off.
 */
export const MOSSLOTH: TailoredCostume = {
  dress: (view) => ({
    ...sleeves(view),
    body: { over: (k) => nightshirt(k, view.dir) },
    flame: {
      keep: "",
      over: (k) =>
        acornCap(k, view.dir, {
          head: "mossloth",
          cloth: CUP,
          ink: INK,
          brow: 67,
          nape: 73,
          top: 38,
        }),
    },
  }),
};
