import { smooth } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { TailoredCostume } from "../../types";
import { EDGE, INK, VELVET } from "../kit/cloth";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { velvet } from "../kit/velvet";

/** A bell from the shoulders to the feet. */
const GOWN = cutTo({ hem: 167, wide: [47, 43], sag: 4.4 });
/** A small pair of wings, open. */
const WINGS: Constellation = {
  dots: [
    [0, 3.4, 2.1],
    [-6.4, -5.4, 1.4],
    [-12.6, -4, 1.8],
    [-9.4, 3.2, 1.2],
    [6.6, -5.8, 1.8],
    [12.4, -3.4, 1.3],
    [8.8, 3.6, 1.4],
  ],
  runs: [[0, 1, 2, 3, 0, 4, 5, 6, 0]],
};
const DIADEM: Diadem = {
  head: "lumoth",
  brow: 67.6,
  nape: 77,
  dip: 1,
  crystals: [
    { round: -22, tall: 10, wide: 7.6, cut: "point", hung: true },
    { round: 0, tall: 15, wide: 10, cut: "point", hung: true },
    { round: 22, tall: 10, wide: 7.6, cut: "point", hung: true },
  ],
};
const { front, side, far } = ARM_POSES.lumoth;
const sleeves = pairOfSleeves(
  {
    fabric: VELVET,
    ink: INK,
    ease: [2.4, 3, 2.6],
    cuff: { fabric: EDGE, share: 0.1, line: EDGE.light },
  },
  {
    front: endingAt(front, 0.68),
    near: endingAt(side, 0.68),
    far: endingAt(far, 0.68),
  },
);

/** Lumoth "Aurora Envoy": a long bell of a gown, a pair of wings sewn on it. */
export const LUMOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        over: (k) =>
          velvet(k, dir, {
            cut: GOWN,
            edges: smooth(
              GOWN.on[dir === "left" ? "side" : "front"].along(167),
              false,
            ),
            folds: [
              [-0.74, 134, 8],
              [-0.3, 146, 6],
              [0.26, 148, 6],
              [0.7, 132, 8],
            ],
            sign: { of: WINGS, at: [0, 144], size: 1.2 },
          }) +
          standCollar(k, dir, {
            cloth: VELVET,
            lining: VELVET.deep,
            edge: EDGE.base,
          }),
      },
      head: { over: (k) => diadem(k, dir, DIADEM) },
    };
  },
};
