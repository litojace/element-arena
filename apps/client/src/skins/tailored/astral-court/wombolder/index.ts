import { dot } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { GOWN } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { TailoredCostume } from "../../types";
import { EDGE, INK, VELVET } from "../kit/cloth";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { corded } from "../kit/trim";
import { velvet } from "../kit/velvet";

/** A rock coming down, and the two lines it leaves. */
const METEOR: Constellation = {
  dots: [
    [-5.6, 5, 2.5],
    [-0.4, -2.4, 1.4],
    [5, -8.6, 1.3],
    [1.6, 3, 1.4],
    [7.4, -2.6, 1.3],
  ],
  runs: [
    [0, 1, 2],
    [0, 3, 4],
  ],
};
const DIADEM: Diadem = {
  head: "wombolder",
  brow: 68,
  nape: 76,
  crystals: [
    { round: 0, tall: 13, wide: 11, cut: "block" },
    { round: -23, tall: 10, wide: 9.6, cut: "block" },
    { round: 23, tall: 10, wide: 9.6, cut: "block" },
  ],
};
const { front, side, far } = ARM_POSES.wombolder;
const sleeves = pairOfSleeves(
  {
    fabric: VELVET,
    ink: INK,
    ease: [2.6, 3, 3.4],
    cuff: { fabric: VELVET, share: 0.2, line: EDGE.base },
  },
  {
    front: endingAt(front, 0.66),
    near: endingAt(side, 0.66),
    far: endingAt(far, 0.66),
  },
);
const button =
  dot(0.4, 0.7, 2.5, 2.5, VELVET.deep, 0.8) +
  dot(0, 0, 2.2, 2.2, INK) +
  dot(0, 0, 1.6, 1.6, EDGE.base) +
  dot(-0.5, -0.5, 0.6, 0.6, EDGE.light);
/** One front over the other, two rows of buttons down them. */
const closing = (on: Drape, dir: RedesignView) => {
  if (dir === "up") return "";
  const c = frontOf(dir),
    part = dir === "left" ? 0.16 : 0.24;
  return (
    corded(on.down(c + part * 1.5, 112, 170), 1.9) +
    [130, 140, 150]
      .flatMap((v) => [-part, part].map((u) => sewn(button, on.spot(c + u, v))))
      .join("")
  );
};

/** Wombolder "Meteor Sentinel": a double-breasted long coat, a falling rock on it. */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        over: (k) =>
          velvet(k, dir, {
            cut: GOWN,
            edges: GOWN.on[dir === "left" ? "side" : "front"].level(163.6),
            sewnOn: (_, on) => closing(on, dir),
            sign: {
              of: METEOR,
              at: [dir === "left" ? 1.2 : -0.52, 152],
              size: 1,
            },
          }) +
          standCollar(k, dir, {
            cloth: VELVET,
            lining: VELVET.deep,
            edge: EDGE.base,
          }),
      },
      flame: { keep: "", over: (k) => diadem(k, dir, DIADEM) },
    };
  },
};
