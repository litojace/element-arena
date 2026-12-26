import { dot, line } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { diveSuit } from "../props/dive-suit";
import { hose } from "../props/hose";
import { BRASS, BRONZE } from "../props/metal";
import { neckRing } from "../props/neck-ring";
import { weightBelt } from "../props/weight-belt";
import { CANVAS, CORAL, INK, LEATHER } from "./cloth";
import { coralCap } from "./coral-cap";

const LONG = 0.66;
const { front, side, far } = ARM_POSES.terradon;
const sleeves = pairOfSleeves(
  {
    fabric: CANVAS,
    ink: INK,
    ease: [3, 4, 4],
    cuff: { fabric: LEATHER, share: 0.2, line: LEATHER.light },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** The corselet a hard hat bolts to: a bronze plate over chest and shoulders. */
const CORSELET: Record<
  RedesignView,
  {
    plate: string;
    shine: string;
    bolts: readonly (readonly [number, number])[];
  }
> = {
  down: {
    plate:
      "M71 106H129Q135 114 134 124Q126 137 100 138Q74 137 66 124Q65 114 71 106Z",
    shine: "M71 124Q76 131 90 133.4",
    bolts: [
      [74, 126],
      [86, 131.6],
      [100, 133.4],
      [114, 131.6],
      [126, 126],
    ],
  },
  left: {
    plate:
      "M74 106H126Q131 114 129 124Q121 136 98 137.4Q76 136 69.6 125Q69 114 74 106Z",
    shine: "M73.6 125Q78 131 88 132.6",
    bolts: [
      [76, 127],
      [86, 131.4],
      [98, 133],
      [110, 131.4],
      [121, 126],
    ],
  },
  up: {
    plate:
      "M71 106H129Q135 114 134 123Q126 134 100 135Q74 134 66 123Q65 114 71 106Z",
    shine: "M71 123Q76 129 90 130.6",
    bolts: [
      [74, 125],
      [86, 129.4],
      [100, 130.6],
      [114, 129.4],
      [126, 125],
    ],
  },
};
const corselet = (k: Kit, dir: RedesignView) => {
  const { plate, shine, bolts } = CORSELET[dir];
  return (
    k.form(
      plate,
      clothFill(k, "corselet", BRONZE, [70, 110, 132, 134]),
      line(shine, "#ffffff", 1.8, 0.7),
    ) +
    bolts
      .map(
        ([x, y]) =>
          dot(x, y, 3, 3, INK) +
          dot(x, y, 2, 2, BRASS.base) +
          dot(x - 0.6, y - 0.6, 0.7, 0.7, "#ffffff"),
      )
      .join("")
  );
};
const HOSE: Record<"down" | "left", string> = {
  down: "M112 134Q124 141 118 151",
  left: "M84 134Q74 141 79 151",
};
const suit = (k: Kit, dir: RedesignView) =>
  diveSuit(k, dir, {
    cloth: CANVAS,
    ink: INK,
    tape: CORAL.mid,
    sewnOn: (_, on) =>
      weightBelt(on, dir, { web: LEATHER, metal: BRASS, ink: INK, v: 152 }),
  }) +
  (dir === "up" ? "" : hose(HOSE[dir], LEATHER, INK)) +
  corselet(k, dir) +
  neckRing(k, dir, BRONZE, INK);

/**
 * Terradon "Reef Bastion": a hard-hat diver of the old school, so long on the
 * bottom that coral has settled on its bronze cap.
 */
export const TERRADON: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, CANVAS),
      ...sleeves(view),
      body: { over: (k) => suit(k, dir) },
      flame: { keep: "", over: (k) => coralCap(k, dir) },
    };
  },
};
