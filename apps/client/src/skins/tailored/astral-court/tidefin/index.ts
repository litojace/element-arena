import { smooth } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { bladeStrap } from "../../costumes/tidefin/blade-strap";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { TailoredCostume } from "../../types";
import { EDGE, INK, VELVET } from "../kit/cloth";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { velvet } from "../kit/velvet";
import { sash, wrapped } from "../kit/wrap";

const TUNIC = cutTo({ hem: 159, wide: [36, 35] });
/** A wave about to turn over. */
const WAVE: Constellation = {
  dots: [
    [-9, 4, 1.5],
    [-3.6, 1.4, 1.5],
    [1, -4.6, 1.9],
    [6.6, -4.4, 1.5],
    [6, 0.8, 1.4],
  ],
  runs: [[0, 1, 2, 3, 4]],
};
const DIADEM: Diadem = {
  head: "tidefin",
  brow: 68.6,
  nape: 76,
  crystals: [
    { round: 0, tall: 14, wide: 14, cut: "round" },
    { round: -23, tall: 10.6, wide: 12, cut: "round" },
    { round: 23, tall: 10.6, wide: 12, cut: "round" },
    { round: -44, tall: 8, wide: 10, cut: "round" },
    { round: 44, tall: 8, wide: 10, cut: "round" },
  ],
};
const { front, side, far } = ARM_POSES.tidefin;
/** To the elbow, wide open: a sleeve to reach into water with. */
const sleeves = pairOfSleeves(
  {
    fabric: VELVET,
    ink: INK,
    ease: [2.6, 3.8, 5],
    cuff: { fabric: EDGE, share: 0.1, line: EDGE.light },
  },
  {
    front: endingAt(front, 0.5),
    near: endingAt(side, 0.5),
    far: endingAt(far, 0.5),
  },
);

/** Tidefin "Tidal Astrologer": a wrapped tunic and its sash, a wave on the chest. */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [159, 163.6], longer: 3 },
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        over: (k) =>
          velvet(k, dir, {
            cut: TUNIC,
            edges: smooth(
              TUNIC.on[dir === "left" ? "side" : "front"].along(159),
              false,
            ),
            sewnOn: (kit, on) =>
              wrapped(on, dir) + sash(kit, on) + bladeStrap(dir, EDGE, INK),
            // In profile the strap lies over it.
            sign:
              dir === "left"
                ? undefined
                : { of: WAVE, at: [0.4, 132], size: 0.8 },
          }),
      },
      flame: { keep: "", over: (k) => diadem(k, dir, DIADEM) },
    };
  },
};
