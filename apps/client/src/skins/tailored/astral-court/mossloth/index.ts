import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { TailoredCostume } from "../../types";
import { EDGE, INK, VELVET } from "../kit/cloth";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { velvet } from "../kit/velvet";
import { sash, wrapped } from "../kit/wrap";

const ROBE = cutTo({ hem: 163, wide: [42, 39] });
/** Night and day in even measure: a beam, and the same on each side. */
const BALANCE: Constellation = {
  dots: [
    [0, -6.4, 1.9],
    [-9, -3.4, 1.5],
    [9, -3.4, 1.5],
    [-9, 5, 2],
    [9, 5, 2],
  ],
  runs: [[3, 1, 0, 2, 4]],
};
const DIADEM: Diadem = {
  head: "mossloth",
  brow: 69,
  nape: 76,
  crystals: [
    { round: -12, tall: 15, wide: 10 },
    { round: 12, tall: 15, wide: 10 },
  ],
};
const { front, side } = ARM_POSES.mossloth;
const sleeves = pairOfSleeves(
  {
    fabric: VELVET,
    ink: INK,
    ease: [2.8, 4.6, 8],
    cuff: { fabric: EDGE, share: 0.1, line: EDGE.light },
    crush: 0.5,
  },
  {
    front: endingAt(front, 0.68),
    near: endingAt(side, 0.68),
  },
);

/** Mossloth "Dreaming Equinox": a loose wrapped robe, an even balance on its skirt. */
export const MOSSLOTH: TailoredCostume = {
  ownCrest: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        over: (k) =>
          velvet(k, dir, {
            cut: ROBE,
            edges: ROBE.on[dir === "left" ? "side" : "front"].level(162.4),
            sewnOn: (kit, on) =>
              wrapped(on, dir, 138) + sash(kit, on, 136, 143),
            sign: { of: BALANCE, at: [0, 153], size: 0.85 },
          }),
      },
      // Over what grows on its head, which stands behind the brow.
      flame: { over: (k) => diadem(k, dir, DIADEM) },
    };
  },
};
