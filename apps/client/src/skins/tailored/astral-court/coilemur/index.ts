import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { BLOUSE } from "../../alma-mexicana/garment";
import { skirt } from "../../alma-mexicana/skirt";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { TailoredCostume } from "../../types";
import { EDGE, INK, VELVET } from "../kit/cloth";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { bound } from "../kit/trim";
import { velvet } from "../kit/velvet";

/** A bright head and the long bend behind it. */
const COMET: Constellation = {
  dots: [
    [-7.4, 5.4, 2.4],
    [-1.6, 1.4, 1.6],
    [3.6, -3, 1.4],
    [7.4, -8.6, 1.2],
  ],
  runs: [[0, 1, 2, 3]],
};
const DIADEM: Diadem = {
  head: "coilemur",
  brow: 68,
  nape: 77,
  dip: 2,
  crystals: [{ round: 4, tall: 18, wide: 12, cut: "leaf", lean: 34 }],
};
const { front, side, far } = ARM_POSES.coilemur;
const sleeves = pairOfSleeves(
  {
    fabric: VELVET,
    ink: INK,
    ease: [2.8, 3.8, 4.6],
    cuff: { fabric: EDGE, share: 0.1, line: EDGE.light },
  },
  {
    front: endingAt(front, 0.36),
    near: endingAt(side, 0.36),
    far: endingAt(far, 0.36),
  },
);

/** Coilemur "Comet Acrobat": a short-sleeved tunic, its skirt fluted to leap in. */
export const COILEMUR: TailoredCostume = {
  overTail: { hem: [156.4, 160], longer: 5 },
  ownCrest: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        over: (k) =>
          skirt(k, dir, {
            cloth: VELVET,
            waist: 139,
            hem: 155,
            flare: 11,
            sewnOn: (_, on) => bound(on.level(154.6), 2.8),
          }) +
          velvet(k, dir, {
            cut: BLOUSE,
            edges: BLOUSE.on[dir === "left" ? "side" : "front"].level(141.6),
            sign: { of: COMET, at: [0, 130.6], size: 0.88 },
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
