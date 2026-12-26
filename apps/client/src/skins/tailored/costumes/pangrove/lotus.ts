import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { closedOn, gripOf, raisedWrist } from "../../closed-paw";
import { leafHat, lotusStem, type LeafHat } from "../../props/lotus-pond";
import type { TailoredLayers, TailorView } from "../../types";
import { PAW } from "./cloth";

/** A child of the lotus fields: the leaf for the sun, a flower to take home. */
const HAT: Record<RedesignView, LeafHat> = {
  down: {
    crown: [100, 40],
    back: [
      [34, 68],
      [46, 55],
      [67, 44],
      [100, 39],
      [133, 44],
      [154, 55],
      [166, 68],
    ],
    brim: [
      [166, 68],
      [154, 65],
      [142, 71],
      [128, 67],
      [114, 74],
      [100, 68],
      [86, 74],
      [72, 67],
      [58, 71],
      [46, 65],
      [34, 68],
    ],
  },
  left: {
    crown: [98, 40],
    back: [
      [37, 65],
      [49, 53],
      [69, 43],
      [98, 39],
      [129, 45],
      [150, 57],
      [161, 72],
    ],
    brim: [
      [161, 72],
      [149, 69],
      [138, 75],
      [124, 69],
      [111, 75],
      [97, 68],
      [84, 74],
      [71, 67],
      [59, 71],
      [48, 64],
      [37, 65],
    ],
  },
  up: {
    crown: [100, 40],
    back: [
      [34, 71],
      [46, 56],
      [67, 45],
      [100, 39],
      [133, 45],
      [154, 56],
      [166, 71],
    ],
    brim: [
      [166, 71],
      [154, 69],
      [142, 76],
      [128, 73],
      [114, 81],
      [100, 76],
      [86, 81],
      [72, 73],
      [58, 76],
      [46, 69],
      [34, 71],
    ],
  },
};
/** The flower it takes home, in the paw on the viewer's right. */
interface Picked {
  foot: Pt;
  tip: Pt;
  /** Where the paw closes on the stem, and how the stem leans there. */
  at: Pt;
  lean: number;
}
const REST: Picked = {
  foot: [134.3, 159.7],
  tip: [166.9, 107.1],
  at: [138.5, 149.7],
  lean: 24,
};
/** A raised arm is drawn hanging: held level there it stands up beside it. */
const RAISED: Picked = {
  foot: [104, 152],
  tip: [170, 150],
  at: [118, 151],
  lean: 86,
};
const PROFILE: Record<TailorView["arms"], Picked> = {
  rest: {
    foot: [106.5, 158.9],
    tip: [38.5, 132.9],
    at: [95.9, 154.9],
    lean: -69,
  },
  raised: { foot: [97, 140], tip: [74, 199], at: [92, 153], lean: -159 },
};
const SIZE = 1.05;
const mirrored = ({ foot, tip, at, lean }: Picked): Picked => {
  const over = ([x, y]: Pt): Pt => [200 - x, y];
  return { foot: over(foot), tip: over(tip), at: over(at), lean: -lean };
};
export const flower = ({ dir, arms }: TailorView): TailoredLayers => {
  const raised = arms === "raised",
    front = raised ? RAISED : REST,
    { foot, tip, at, lean } =
      dir === "left" ? PROFILE[arms] : dir === "up" ? mirrored(front) : front,
    arm = dir === "up" ? "armL" : "armR",
    { knuckles } = gripOf({ dir, arm });
  return {
    [arm]: closedOn(
      { dir, arm },
      {
        ...PAW,
        at,
        lean,
        wrist: raised
          ? raisedWrist({ dir, arm }, at)
          : [at[0] - knuckles * 3, at[1] - 12],
      },
      (k) => lotusStem(k, foot, tip, SIZE),
    ),
  };
};
export const leaf = ({ dir }: TailorView): TailoredLayers => ({
  flame: { over: (k) => leafHat(k, HAT[dir]) },
});
