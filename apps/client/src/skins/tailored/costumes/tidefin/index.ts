import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RestingArm } from "../../../../champion-redesign/plush/arm-rest";
import { fabric } from "../../fabric";
import { lotusLamp } from "../../props/lotus";
import { hatShade, poemHat, strap, type HatFit } from "../../props/poem-hat";
import { flying } from "../../ribbon";
import { otherArm, raisedArm, sleeve, type SleeveCut } from "../../sleeve";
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
  FLOWING,
  GOLD,
  panelBehind,
  underDress,
  SLIM,
  trouser,
} from "./ao-dai";
import { lotusCollar } from "./lotus-collar";

/**
 * Tidefin "Hoa Đăng": a Huế student in a blue silk áo dài embroidered with
 * the river's scales, a poem hat, and a paper lotus to set afloat.
 */
const POSE = ARM_POSES.tidefin;
const INK = "#4a1430",
  VIOLET = fabric("silk", "#9a57b8", { light: "#ecc9fa", deep: "#4a1f6e" });
const SLEEVE: SleeveCut = {
  fabric: BLUE,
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

const LAMP: Record<TailorView["dir"], { x: number; y: number; r: number }> = {
  down: { x: 158, y: 138, r: 17 },
  left: { x: 62, y: 139, r: 17 },
  up: { x: 161, y: 136, r: 17 },
};
const armsOf = (
  { dir, arms }: TailorView,
  cut: SleeveCut,
  lamp: { x: number; y: number; r: number },
): TailoredLayers => {
  if (dir === "left")
    return {
      armR: {
        under: (k) => lotusLamp(k, "lamp", lamp),
        over: (k) =>
          sleeve(k, "near", to(POSE.holdSide, 0.7), cut, {
            outer: 2,
            inner: 2,
          }),
      },
    };
  const free =
    arms === "raised"
      ? raisedArm([84, 126], 0, -1)
      : to(otherArm(POSE.front), 0.68);
  return {
    armR: {
      under: (k) => lotusLamp(k, "lamp", lamp),
      over: (k) => sleeve(k, "r", to(POSE.hold, 0.66), cut, { inner: 3 }),
    },
    armL: { over: (k) => sleeve(k, "l", free, cut, { inner: 3 }) },
  };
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
  heldOff: true,
  dress(view) {
    const { dir } = view,
      side = dir === "left",
      [left, right] = legsAt(dir),
      behind = cut.behind[side ? "side" : "front"];
    return {
      ...armsOf(view, sewnSleeve, {
        ...LAMP[dir],
        // A bigger lamp stands as far out again, clear of the collar.
        x: LAMP[dir].x + (side ? -47 : 24) * (lamp - 1),
        r: LAMP[dir].r * lamp,
      }),
      legL: { over: trouser(left) },
      legR: { over: trouser(right) },
      ...(dir !== "up" && behind && { wings: { over: panelBehind(behind) } }),
      body: {
        over: (k) => underDress(side)(k) + dress(dir, { cut, flowerAt })(k),
      },
      ...(collar && { scarf: { over: (k) => lotusCollar(k, dir) } }),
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
/** Bolder: wide court sleeves, panels on the wind, a lotus round the shoulders. */
export const TIDEFIN_B = costume({
  cut: FLOWING,
  sleeve: { ...SLEEVE, ease: [2.4, 4.2, 7.6], bow: 4 },
  lamp: 1.18,
  collar: true,
  ribbons: true,
  flowerAt: null,
});
