import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { MANTLE } from "../../../../champion-redesign/plush/shadopus";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { bambooHat, underHat, type BambooHat } from "../bamboo-hat";
import { BAMBOO, GAUZE, INK, LINEN } from "./cloth";

/**
 * The wanderer's bamboo hat with a veil of thin gauze from its rim: short over
 * the brow, clear of the eyes, and down to the shoulders behind.
 */
const HAT: Record<RedesignView, Omit<BambooHat, "tones" | "ink" | "bound">> = {
  down: { tip: [100, 26], rim: { left: 37, right: 163, y: 66, bow: 7 } },
  left: { tip: [103, 27], rim: { left: 39, right: 165, y: 67, bow: 7 } },
  up: { tip: [100, 26], rim: { left: 37, right: 163, y: 66, bow: 9 } },
};
const madeOf = (dir: RedesignView): BambooHat => ({
  ...HAT[dir],
  tones: BAMBOO,
  ink: INK,
  bound: LINEN.base,
});
/** A width of gauze: its top on the rim, its foot in soft waves. */
const gauze = (top: readonly Pt[], foot: readonly Pt[], folds: string) => {
  const d = `${smooth(top, false)}${smooth(foot, false).replace("M", "L")}Z`;
  return (
    flat(d, GAUZE, 0.5) +
    line(folds, "#ffffff", 1.6, 0.6) +
    // Its hem, hardly thicker than the gauze.
    line(d, "#ffffff", 1.1, 0.7)
  );
};
const LONG: Record<RedesignView, string> = {
  down: gauze(
    [
      [43, 66],
      [100, 70],
      [157, 66],
    ],
    [
      [154, 116],
      [140, 121],
      [126, 117],
      [100, 121],
      [74, 117],
      [60, 121],
      [46, 116],
    ],
    "M50 74Q48 96 51 114M150 74Q152 96 149 114",
  ),
  left: gauze(
    [
      [118, 72],
      [140, 71],
      [160, 67],
    ],
    [
      [157, 114],
      [146, 120],
      [134, 117],
      [122, 113],
    ],
    "M152 76Q154 96 150 113M140 78Q143 98 139 115M129 78Q131 96 128 110",
  ),
  up: gauze(
    [
      [43, 67],
      [100, 75],
      [157, 67],
    ],
    [
      [154, 116],
      [138, 122],
      [120, 118],
      [100, 123],
      [80, 118],
      [62, 122],
      [46, 116],
    ],
    "M54 76Q51 98 55 116M74 79Q72 100 75 116M100 81V120M126 79Q128 100 125 116M146 76Q149 98 145 116",
  ),
};
/** What falls over the brow: a hand's breadth, no more. */
const SHORT: Partial<Record<RedesignView, string>> = {
  down: gauze(
    [
      [56, 69],
      [100, 75],
      [144, 69],
    ],
    [
      [143, 80],
      [126, 85],
      [100, 82],
      [74, 85],
      [57, 80],
    ],
    "M66 74V82M88 76V82M112 76V82M134 74V82",
  ),
  left: gauze(
    [
      [54, 69],
      [98, 74],
      [142, 73],
    ],
    [
      [143, 84],
      [122, 87],
      [102, 83],
      [80, 85],
      [58, 80],
    ],
    "M66 74V80M84 76V82M104 76V82M124 76V84",
  ),
};
export const behind = (dir: RedesignView) => () =>
  dir === "up" ? "" : LONG[dir];
export const hat = (dir: RedesignView) => (k: Kit) => {
  const made = madeOf(dir);
  return (
    (dir === "up"
      ? LONG.up
      : k.cut(
          underHat(k, made, INK),
          dir === "left" ? MANTLE.side : MANTLE.front,
        ) + SHORT[dir]) + bambooHat(k, made)
  );
};
