import {
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { UNDER_SHOULDER } from "../../../../champion-redesign/plush/joints";
import type { RestingArm } from "../../../../champion-redesign/plush/arm-rest";
import { fabric } from "../../fabric";
import { lotusLamp } from "../../props/lotus";
import { hatShade, poemHat, strap, type HatFit } from "../../props/poem-hat";
import { flying } from "../../ribbon";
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
  FLOWING,
  GOLD,
  INK,
  panelBehind,
  underDress,
  SLIM,
  trouser,
  VIOLET,
} from "./ao-dai";
import { bladeStrap } from "./blade-strap";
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
 * `raised`: turned back on an arm drawn to be raised (raised-arm.ts).
 */
interface LampPlace {
  x: number;
  y: number;
  r: number;
  raised?: boolean;
}
const LAMP: Record<TailorView["dir"], LampPlace> = {
  down: { x: 45.4, y: 149, r: 17 },
  left: { x: 56, y: 146, r: 17 },
  up: { x: 45.4, y: 149, r: 17 },
};
const RAISED_LAMP: LampPlace = { x: 86, y: 151, r: 17, raised: true };
const lampIn =
  ({ x, y, raised, r }: LampPlace, small: boolean): Piece =>
  (k) => {
    const lamp = lotusLamp(k, "lamp", {
      ...(raised ? { x: 0, y: 0 } : { x, y }),
      r,
      small,
    });
    return raised ? group(lamp, `translate(${x} ${y}) rotate(-95)`) : lamp;
  };
/** The near arm raised, as it is drawn in profile (raised-arm.ts). */
const RAISED_SIDE = to(raisedArm([105, 126], 38), 0.7);
const raised = (way: 1 | -1) =>
  raisedArm(
    [100 + way * (UNDER_SHOULDER[0] - 100), UNDER_SHOULDER[1]],
    0,
    way,
    4,
  );
const armsOf = (
  { dir, arms, small }: TailorView,
  cut: SleeveCut,
  grown: number,
): TailoredLayers => {
  const isRaised = arms === "raised",
    side = dir === "left",
    place = isRaised && !side ? RAISED_LAMP : LAMP[dir];
  // A bigger lamp stands further out, its leaf still in the palm.
  const further = place.raised ? 0 : -20 * (grown - 1);
  const lamp = lampIn(
    { ...place, x: place.x + further, r: place.r * grown },
    small,
  );
  if (side)
    return {
      armR: sleeved(
        "near",
        isRaised ? RAISED_SIDE : to(POSE.side, 0.68),
        cut,
        "across",
      ),
      ...(!isRaised && {
        armL: {
          ...sleeved("far", to(POSE.far, 0.68), cut, "under"),
          under: lamp,
        },
      }),
    };
  return {
    armR: sleeved(
      "r",
      isRaised ? raised(1) : to(POSE.front, 0.68),
      cut,
      "under",
    ),
    armL: {
      ...sleeved(
        "l",
        isRaised ? raised(-1) : to(otherArm(POSE.front), 0.68),
        cut,
        "under",
      ),
      under: lamp,
    },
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
  carries: "armL",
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
          (back && collar ? group(lotusCollar(k, dir), "translate(0 4)") : ""),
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
/** Bolder: wide court sleeves, panels on the wind, a lotus round the shoulders. */
export const TIDEFIN_B = costume({
  cut: FLOWING,
  sleeve: { ...SLEEVE, ease: [2.4, 4.2, 7.6], bow: 4 },
  lamp: 1.1,
  collar: true,
  ribbons: true,
  flowerAt: null,
});
