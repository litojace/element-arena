import { line, type Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import type { Kit, TailorView } from "../../types";
import { jeogori, ROUND, sideOf } from "../jeogori";
import { BLUE, INK, SHADE, TOWEL, WHITE } from "./cloth";
import { charm, waistRound } from "./satba";
import { seat } from "./shorts";

/**
 * As the wrestlers in the old genre paintings: a short white jacket with its
 * sleeves pushed up, tucked under the satba, and a towel round the neck.
 */
const FOOT = 147;
/** Each end of the towel, from the neck down. */
const TOWEL_ENDS: Record<
  Exclude<TailorView["facing"], "up">,
  readonly (readonly [run: readonly Pt[], wide: number])[]
> = {
  down: [
    [
      [
        [84, 106],
        [79.6, 118],
        [78, 139],
      ],
      6,
    ],
    [
      [
        [116, 106],
        [120.4, 118],
        [121, 135],
      ],
      6,
    ],
  ],
  left: [
    [
      [
        [98, 106],
        [92, 118],
        [88, 137],
      ],
      6,
    ],
  ],
  right: [
    [
      [
        [98, 106],
        [92, 118],
        [88, 137],
      ],
      6,
    ],
  ],
};
const towel = (k: Kit, facing: TailorView["facing"]) =>
  facing === "up"
    ? ""
    : TOWEL_ENDS[facing]
        .map(([[a, b, c], half], i) => {
          const stripe = (y: number) =>
            line(
              `M${c[0] - half} ${c[1] + y}L${c[0] + half} ${c[1] + y + 0.6}`,
              BLUE.base,
              1.7,
            );
          return k.form(
            `M${a[0] - half + 1} ${a[1]}Q${b[0] - half} ${b[1]} ${c[0] - half} ${c[1]}L${c[0] + half} ${c[1] + 0.6}Q${b[0] + half} ${b[1]} ${a[0] + half - 1} ${a[1]}Z`,
            clothFill(k, `towel${i}`, TOWEL, [
              c[0] - half,
              b[1] - 4,
              c[0] + half,
              c[1],
            ]),
            fold(k, `towelf${i}`, [a, b, c], 4, TOWEL, { depth: 0.55 }) +
              stripe(-5.6) +
              stripe(-3),
          );
        })
        .join("");
const jacket = jeogori({
  cloth: WHITE,
  collar: WHITE,
  ink: INK,
  shade: SHADE,
  foot: FOOT,
});
export const dress = (view: TailorView) => (k: Kit) => {
  const on = ROUND[sideOf(view.dir)];
  return (
    seat(k, view) +
    jacket(view)(k) +
    towel(k, view.facing) +
    waistRound(k, on, view.facing) +
    charm(k, on, view.dir)
  );
};

const SLEEVE: SleeveCut = {
  fabric: WHITE,
  ink: INK,
  ease: [2.4, 3, 4],
  cuff: { fabric: WHITE, share: 0.26, line: WHITE.deep },
  crush: 0.5,
};
const PUSHED_UP = 0.46;
const { front, side, far } = ARM_POSES.wombolder;
export const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(front, PUSHED_UP),
  near: endingAt(side, PUSHED_UP),
  far: endingAt(far, PUSHED_UP),
});
