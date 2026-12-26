import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { closedOn } from "../../closed-paw";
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
  foot: [134.4, 162.6],
  tip: [167, 110],
  at: [138.6, 152.6],
  lean: 24,
};
/** A raised arm is drawn hanging: held level there it stands up beside it. */
const RAISED: Picked = {
  foot: [104, 152],
  tip: [170, 150],
  at: [118, 151],
  lean: 86,
};
const PROFILE: Record<TailorView["arms"], Pick<Picked, "foot" | "tip">> = {
  rest: { foot: [106, 160], tip: [38, 134] },
  raised: { foot: [97, 140], tip: [74, 199] },
};
const SIZE = 1.05;
const mirrored = ({ foot, tip, at, lean }: Picked): Picked => {
  const over = ([x, y]: Pt): Pt => [200 - x, y];
  return { foot: over(foot), tip: over(tip), at: over(at), lean: -lean };
};
export const flower = ({ dir, arms }: TailorView): TailoredLayers => {
  const raised = arms === "raised";
  if (dir === "left") {
    const { foot, tip } = PROFILE[arms];
    return { armR: { under: (k) => lotusStem(k, foot, tip, SIZE) } };
  }
  const [arm, out] =
      dir === "up" ? (["armL", -1] as const) : (["armR", 1] as const),
    front = raised ? RAISED : REST,
    { foot, tip, at, lean } = out < 0 ? mirrored(front) : front;
  return {
    [arm]: closedOn(
      { dir, arm },
      {
        ...PAW,
        at,
        lean,
        wrist: raised ? [at[0], at[1] - 14] : [at[0] - out * 2, at[1] - 9],
        size: raised ? 1.3 : 1,
      },
      (k) => lotusStem(k, foot, tip, SIZE),
    ),
  };
};
export const leaf = ({ dir }: TailorView): TailoredLayers => ({
  flame: { over: (k) => leafHat(k, HAT[dir]) },
});
