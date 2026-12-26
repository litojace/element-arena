import {
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { fabric } from "../../fabric";
import { holding } from "../../holding";
import { onOpenPalm, type OnPalm } from "../../open-palm";
import { endingAt, pairOfSleeves, RAISED } from "../../pair-of-sleeves";
import { lotusLamp } from "../../props/lotus";
import { hatShade, poemHat, strap, type HatFit } from "../../props/poem-hat";
import { flying } from "../../ribbon";
import type { SleeveCut } from "../../sleeve";
import type {
  Piece,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import {
  BLUE,
  dress,
  GOLD,
  INK,
  panelBehind,
  underDress,
  trouser,
  VIOLET,
} from "./ao-dai";
import { bladeStrap } from "./blade-strap";
import { HANGING } from "./hanging-cut";
import { lotusCollar } from "./lotus-collar";

/**
 * Tidefin "Hoa Đăng": a Huế student in a blue silk áo dài embroidered with
 * the river's scales, a poem hat, and a paper lotus to set afloat.
 */
/** Wide court sleeves, their ends hanging low. */
const SLEEVE: SleeveCut = {
  fabric: BLUE,
  ink: INK,
  ease: [2.4, 4.2, 7.6],
  bow: 4,
  cuff: {
    fabric: fabric("silk", GOLD, { light: "#fff0b0", deep: "#8f5b14" }),
    share: 0.12,
    line: "#fff0b0",
  },
  crush: 0.6,
};
/** Its own pale paw, a touch of the fins' rose in its shade. */
const PAW = { lit: "#d8d6c4", mid: "#c6c0b2", deep: "#a98a92", ink: INK };
/** Longer than the arms' own cuff lines. */
const LONG = 0.68;
const { front, side, far } = ARM_POSES.tidefin;
const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(front, LONG),
  near: endingAt(side, LONG),
  far: endingAt(far, LONG),
  raised: { front: RAISED.front, near: endingAt(RAISED.near, 0.7) },
});

/**
 * The lamp, in the paw that never draws the blade: its leaf lies in the palm.
 * Held up, so that paw never rises and the lamp stays level.
 */
const LAMP: Record<"down" | "left", OnPalm> = {
  down: { palm: [48, 154], wrist: [64, 142] },
  left: { palm: [54, 153], wrist: [74, 142] },
};
/** The lamp's half width, and from its middle down to under its leaf. */
const LAMP_R = 18.7,
  LAMP_TALL = 9;
const lamp = (view: TailorView) =>
  onOpenPalm(view, LAMP, { fur: PAW, size: 1.15 }, (k, [x, y]) =>
    lotusLamp(k, "lamp", {
      x,
      y: y - LAMP_TALL,
      r: LAMP_R,
      small: view.small,
    }),
  );
const armsOf = (view: TailorView): TailoredLayers => {
  const worn = sleeves(view);
  // The paw that holds the lamp never rises.
  if (view.arms === "raised") return { armR: worn.armR };
  return holding(worn, lamp(view));
};

const HAT: Record<TailorView["dir"], HatFit> = {
  down: { tip: [100, 23], rim: { left: 47, right: 153, y: 70, bow: 8 } },
  left: { tip: [100, 23], rim: { left: 50, right: 148, y: 70.6, bow: 6.4 } },
  up: { tip: [100, 23], rim: { left: 47, right: 153, y: 70, bow: 8 } },
};
/** The strap: from the rim down one cheek, along under the jaw. */
const STRAP: Record<TailorView["dir"], readonly Pt[] | null> = {
  down: [
    [61, 74],
    [58.6, 94],
    [68, 111],
    [84, 121.4],
    [100, 124.4],
    [116, 121.4],
    [132, 111],
    [141.4, 94],
    [139, 74],
  ],
  left: [
    [113, 75],
    [112.6, 94],
    [106, 111],
    [97, 122.6],
  ],
  up: null,
};
/** Drawn again over the strap's end in profile, which goes on under the jaw. */
const JAW: Pt[] = [
  [86, 122.6],
  [97, 123.6],
  [108, 122.4],
];
/** What the hat does to the head under it: its shade, its strap, its ribbons. */
const underHat =
  (dir: TailorView["dir"]): Piece =>
  (k) => {
    const run = STRAP[dir];
    return (
      hatShade(k, HAT[dir], INK) +
      (RIBBONS[dir] ?? [])
        .map((points, i) => flying(k, `tail${i}`, points, [4, 9], VIOLET))
        .join("") +
      (run ? strap(run, INK, 2.4) : "") +
      (dir === "left" ? line(smooth(JAW, false), INK, 2.1) : "")
    );
  };

const legsAt = (dir: TailorView["dir"]) =>
  dir === "left" ? [88, 112] : [83, 117];
/** Long silk ribbons from the hat's strap, tied behind and left to fly. */
const RIBBONS: Partial<Record<TailorView["dir"], readonly (readonly Pt[])[]>> =
  {
    left: [
      [
        [140, 74],
        [151, 84],
        [150, 97],
        [161, 107],
      ],
      [
        [140, 74],
        [146, 88],
        [142, 101],
        [149, 114],
      ],
    ],
    up: [
      [
        [98, 78],
        [90, 91],
        [94, 104],
        [84, 117],
      ],
      [
        [102, 78],
        [111, 92],
        [106, 106],
        [115, 121],
      ],
    ],
  };
export const TIDEFIN: TailoredCostume = {
  dress(view) {
    const { dir } = view,
      side = dir === "left",
      back = dir === "up",
      [left, right] = legsAt(dir);
    return {
      ...armsOf(view),
      legL: { over: trouser(left) },
      legR: { over: trouser(right) },
      ...(dir === "down" && { wings: { over: panelBehind(HANGING.behind) } }),
      body: {
        // From behind the collar goes with the dress: the blade lies over it.
        over: (k) =>
          underDress(side)(k) +
          dress(dir, {
            cut: HANGING,
            worn: (panel) => (panel ? "" : bladeStrap(dir)),
          })(k) +
          (back ? group(lotusCollar(k, dir), "translate(0 1.6)") : ""),
      },
      ...(!back && { scarf: { over: (k) => lotusCollar(k, dir) } }),
      head: { over: underHat(dir) },
      flame: { over: (k) => poemHat(k, dir, HAT[dir]) },
    };
  },
};
