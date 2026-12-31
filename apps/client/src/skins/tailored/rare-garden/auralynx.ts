import { line } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { garment, GOWN, sideOf } from "../alma-mexicana/garment";
import { fabric } from "../fabric";
import { seam } from "../folds";
import { FRONT } from "../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../pair-of-sleeves";
import { sakura } from "../props/sakura";
import type { Kit, TailoredCostume } from "../types";
import { petalRing } from "./kit/petal-ring";

const INK = "#6a2a46";
const ROSE = fabric("silk", "#ee7ba6", { light: "#ffd3e2", deep: "#a03a68" }),
  PETAL = fabric("cotton", "#ffe3ec", { light: "#ffffff", deep: "#e08aac" });
const { front, side, far } = ARM_POSES.auralynx;
const LONG = 0.62;
/** Wide at the wrist, as a bell. */
const sleeves = pairOfSleeves(
  {
    fabric: ROSE,
    ink: INK,
    ease: [2.8, 5.4, 8.4],
    cuff: { fabric: PETAL, share: 0.16, line: PETAL.light },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
const robe = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: ROSE,
    ink: INK,
    folds: [
      [-0.68, 128, 7],
      [-0.3, 138, 5],
      [0.34, 134, 6],
      [0.7, 126, 7],
    ],
    sewnOn: (_, on) =>
      line(on.level(161.6), ROSE.deep, 6.6, 0.6) +
      line(on.level(161.8), PETAL.base, 4.6) +
      (dir === "up" ? "" : seam(on.down(FRONT[dir], 118, 172), ROSE, 1.7)),
  }) +
  petalRing(k, GOWN.on[sideOf(dir)], {
    name: "collar",
    cut: "notched",
    cloth: PETAL,
    ink: INK,
    at: 112,
    count: 6,
    long: 23,
    wide: 9,
  }) +
  (dir === "up"
    ? ""
    : sakura(k, [dir === "left" ? 83 : 100, 128], dir === "left" ? 0.6 : 0.68));

/**
 * Auralynx "Cherry Blossom": a loose robe of blossom-pink silk under a collar
 * cut in petals, one open blossom for its clasp.
 */
export const AURALYNX: TailoredCostume = {
  overTail: { hem: [165, 171] },
  bareWrists: true,
  takesOff: ["scarf"],
  dress: (view) => ({
    ...sleeves(view),
    body: { over: (k) => robe(k, view.dir) },
  }),
};
