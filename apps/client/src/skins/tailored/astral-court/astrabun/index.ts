import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { BLOUSE } from "../../alma-mexicana/garment";
import { skirt, skirtDrape } from "../../alma-mexicana/skirt";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { TailoredCostume, TailoredLayers } from "../../types";
import { EDGE, INK, VELVET } from "../kit/cloth";
import { constellation, type Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { bound, corded } from "../kit/trim";
import { velvet } from "../kit/velvet";

/** A new moon lying on its back, both its edges. */
const CRESCENT: Constellation = {
  dots: [
    [-8.4, -5.4, 1.3],
    [-6.6, 2.8, 1.7],
    [0, 6.8, 2.2],
    [6.4, 2.2, 1.4],
    [8.6, -5, 1.6],
    [0.6, 0.6, 1.2],
  ],
  runs: [[0, 1, 2, 3, 4, 5, 0]],
};
const DIADEM: Diadem = {
  head: "astrabun",
  brow: 68,
  nape: 76,
  crystals: [
    { round: 0, tall: 14, wide: 10.4, cut: "drop" },
    { round: -18, tall: 11, wide: 9, cut: "drop", lean: -6 },
    { round: 18, tall: 11, wide: 9, cut: "drop", lean: 6 },
    { round: -36, tall: 9, wide: 8, cut: "drop", lean: -12 },
    { round: 36, tall: 9, wide: 8, cut: "drop", lean: 12 },
  ],
};
const { front, hold, holdSide } = ARM_POSES.astrabun;
/** Puffed at the shoulder and caught in a band above the elbow. */
const puffs = pairOfSleeves(
  {
    fabric: VELVET,
    ink: INK,
    ease: [4, 6.4, 3],
    cuff: { fabric: EDGE, share: 0.16, line: EDGE.light },
  },
  {
    front: endingAt(hold!, 0.4),
    left: endingAt(front, 0.4),
    near: endingAt(holdSide!, 0.4),
  },
);
/** They are short: its arms stay whole below them, and its mallet with them. */
const overWholeArms = (worn: TailoredLayers): TailoredLayers =>
  Object.fromEntries(
    Object.entries(worn).map(([part, layer]) => [
      part,
      { ...layer, keep: undefined },
    ]),
  );
const WAIST = 137,
  SKIRT = { waist: WAIST, hem: 165, flare: 17 };

/** Astrabun "Moon Princess": a ball gown with puffed sleeves, a princess's tiara. */
export const ASTRABUN: TailoredCostume = {
  dress: (view) => {
    const { dir } = view,
      side = dir === "left" ? "side" : "front";
    return {
      ...overWholeArms(puffs(view)),
      body: {
        over: (k) =>
          velvet(k, dir, {
            cut: BLOUSE,
            edges: "",
            sewnOn: (_, on) => corded(on.along(114, -0.7, 0.7), 2.4),
          }) +
          skirt(k, dir, {
            ...SKIRT,
            cloth: VELVET,
            sewnOn: (_, on) => bound(on.level(164.4), 3),
          }) +
          // Over the skirt's folds, so that each stitch stays whole.
          (dir === "up"
            ? ""
            : constellation(
                skirtDrape(dir, SKIRT),
                CRESCENT,
                [dir === "left" ? -0.5 : 0, 151],
                1.1,
              )) +
          corded(BLOUSE.on[side].along(WAIST), 2.6),
      },
      flame: { keep: "", over: (k) => diadem(k, dir, DIADEM) },
    };
  },
};
