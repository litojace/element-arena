import {
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { UNDER_SHOULDER } from "../../../../champion-redesign/plush/joints";
import type { RestingArm } from "../../../../champion-redesign/plush/arm-rest";
import { heldUp } from "../../../free-paw";
import { fabric } from "../../fabric";
import { lotusLamp } from "../../props/lotus";
import { hatShade, poemHat, strap, type HatFit } from "../../props/poem-hat";
import { silkRibbon } from "../../ribbon";
import { otherArm, raisedArm, sleeved, type SleeveCut } from "../../sleeve";
import type {
  Piece,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import {
  BLUE,
  dress,
  type DressCut,
  GOLD,
  INK,
  panelBehind,
  underDress,
  SLIM,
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
const POSE = ARM_POSES.tidefin;
const SLEEVE: SleeveCut = {
  fabric: BLUE,
  ink: INK,
  ease: [2.4, 2.4, 3.4],
  cuff: {
    fabric: fabric("silk", GOLD, { light: "#fff0b0", deep: "#8f5b14" }),
    share: 0.12,
    line: "#fff0b0",
  },
  crush: 0.6,
};
type Arm = Pick<RestingArm, "spine" | "wrist">;
const to = (arm: Arm, wrist: number): Arm => ({ ...arm, wrist });

/**
 * The lamp, in the paw that never draws the blade: its leaf lies in the palm.
 * Held up, so that paw never rises and the lamp stays level.
 */
interface LampPlace {
  x: number;
  y: number;
  r: number;
}
const LAMP: Record<TailorView["dir"], LampPlace> = {
  down: { x: 45.4, y: 149, r: 17 },
  left: { x: 56, y: 146, r: 17 },
  up: { x: 45.4, y: 149, r: 17 },
};
const lampIn =
  (place: LampPlace, small: boolean): Piece =>
  (k) =>
    heldUp(lotusLamp(k, "lamp", { ...place, small }));
/** The near arm raised, as it is drawn in profile (raised-arm.ts). */
const RAISED_SIDE = to(raisedArm([105, 126], 38), 0.7);
/** And from the front and the back. */
const RAISED = raisedArm(UNDER_SHOULDER, 0, 1, 4);
const armsOf = (
  { dir, arms, small }: TailorView,
  cut: SleeveCut,
  grown: number,
): TailoredLayers => {
  const isRaised = arms === "raised",
    side = dir === "left",
    { x, y, r } = LAMP[dir];
  const free = side
    ? sleeved(
        "near",
        isRaised ? RAISED_SIDE : to(POSE.side, 0.68),
        cut,
        "across",
      )
    : sleeved("r", isRaised ? RAISED : to(POSE.front, 0.68), cut, "under");
  if (isRaised) return { armR: free };
  // A bigger lamp stands further out, its leaf still in the palm.
  const lamp = lampIn({ x: x - 20 * (grown - 1), y, r: r * grown }, small);
  const holding = side
    ? sleeved("far", to(POSE.far, 0.68), cut, "under")
    : sleeved("l", to(otherArm(POSE.front), 0.68), cut, "under");
  return { armR: free, armL: { ...holding, under: lamp } };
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
  (dir: TailorView["dir"], ribbons: boolean): Piece =>
  (k) => {
    const run = STRAP[dir];
    return (
      hatShade(k, HAT[dir], INK) +
      (ribbons ? (RIBBONS[dir] ?? []) : [])
        .map((points, i) => silkRibbon(k, `tail${i}`, points, [4, 9], VIOLET))
        .join("") +
      (run ? strap(run, INK, 2.4) : "") +
      (dir === "left" ? line(smooth(JAW, false), INK, 2.1) : "")
    );
  };

const legsAt = (dir: TailorView["dir"]) =>
  dir === "left" ? [88, 112] : [83, 117];
/** Long silk ribbons from the hat's strap, tied behind and hanging by their weight. */
const RIBBONS: Partial<Record<TailorView["dir"], readonly (readonly Pt[])[]>> =
  {
    left: [
      [
        [140, 74],
        [147, 87],
        [147.6, 101],
        [150, 115],
      ],
      [
        [140, 74],
        [141.6, 88],
        [140, 104],
        [141, 121],
      ],
    ],
    up: [
      [
        [98, 78],
        [93, 91],
        [93.6, 104],
        [91, 118],
      ],
      [
        [102, 78],
        [107, 92],
        [106.4, 107],
        [109, 122],
      ],
    ],
  };
interface Direction {
  cut: DressCut;
  sleeve: SleeveCut;
  lamp: number;
  collar: boolean;
  ribbons: boolean;
  flowerAt?: number | null;
}
const costume = ({
  cut,
  sleeve: sewnSleeve,
  lamp,
  collar,
  ribbons,
  flowerAt,
}: Direction): TailoredCostume => ({
  dress(view) {
    const { dir } = view,
      side = dir === "left",
      back = dir === "up",
      [left, right] = legsAt(dir);
    return {
      ...armsOf(view, sewnSleeve, lamp),
      legL: { over: trouser(left) },
      legR: { over: trouser(right) },
      ...(dir === "down" && { wings: { over: panelBehind(cut.behind) } }),
      body: {
        // From behind the collar goes with the dress: the blade lies over it.
        over: (k) =>
          underDress(side)(k) +
          dress(dir, {
            cut,
            flowerAt,
            worn: (panel) => (panel ? "" : bladeStrap(dir)),
          })(k) +
          (back && collar
            ? group(lotusCollar(k, dir), "translate(0 1.6)")
            : ""),
      },
      ...(collar && !back && { scarf: { over: (k) => lotusCollar(k, dir) } }),
      head: { over: underHat(dir, ribbons) },
      flame: { over: (k) => poemHat(k, dir, HAT[dir]) },
    };
  },
});
/** Closer to today's: the slim dress, the lamp on the palm. */
export const TIDEFIN_A = costume({
  cut: SLIM,
  sleeve: SLEEVE,
  lamp: 1,
  collar: false,
  ribbons: false,
});
/** Bolder: wide court sleeves, heavy silk, a lotus round the shoulders. */
export const TIDEFIN_B = costume({
  cut: HANGING,
  sleeve: { ...SLEEVE, ease: [2.4, 4.2, 7.6], bow: 4 },
  lamp: 1.1,
  collar: true,
  ribbons: true,
  flowerAt: null,
});
