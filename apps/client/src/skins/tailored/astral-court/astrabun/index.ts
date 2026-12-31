import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { BLOUSE } from "../../alma-mexicana/garment";
import { skirt, skirtDrape } from "../../alma-mexicana/skirt";
import { holding } from "../../holding";
import { malletInPaw } from "../../own-mallet";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { TailoredCostume, TailoredLayers, TailorView } from "../../types";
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
/** The young moon of its name stands in the middle, where its brow wore one. */
const DIADEM: Diadem = {
  head: "astrabun",
  brow: 68,
  nape: 76,
  crystals: [
    { round: 0, tall: 16, wide: 16, cut: "moon" },
    { round: -27, tall: 11, wide: 9.4, cut: "drop", lean: -8 },
    { round: 27, tall: 11, wide: 9.4, cut: "drop", lean: 8 },
  ],
};
/** Its fur in this skin's own colors: lilac down the arm, light at the paw. */
const PAW = { lit: "#b9b9ec", mid: "#e6e4fb", deep: "#cfcdf5", ink: "#1f1a52" };
/** Its own mallet down to the mitt, cut along the bare arm that lies before it. */
const OWN_MALLET = "M138 40V113.6H148.6L139.8 133.4L144.8 141V142.5H220V40Z";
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
/**
 * From the front its paw closes on its own mallet, one shape with the bare arm
 * up to the cuff. In profile and from behind
 * the handle is beyond the hand, and its own paw is right.
 */
const arms = (view: TailorView): TailoredLayers => {
  const worn = overWholeArms(puffs(view));
  if (view.arms === "raised" || view.dir !== "down") return worn;
  const paw = malletInPaw({
    fur: PAW,
    ink: PAW.ink,
    wood: { base: "#b37a45", ink: "#4f2a12" },
    at: [139, 147.8],
    lean: 22,
    wrist: [130.4, 128],
    handle: [
      [142.2, 143.8],
      [133.7, 164.6],
    ],
  });
  return holding(worn, { armR: { ...paw, keep: OWN_MALLET } });
};
const WAIST = 137,
  SKIRT = { waist: WAIST, hem: 165, flare: 17 };

/** Astrabun "Moon Princess": a ball gown with puffed sleeves, a young moon on its diadem. */
export const ASTRABUN: TailoredCostume = {
  dress: (view) => {
    const { dir } = view,
      side = dir === "left" ? "side" : "front";
    return {
      ...arms(view),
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
