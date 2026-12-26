import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { bagSleeves, type Bags } from "../../bag-sleeves";
import { GOLD, INK, RED, SHADE, WHITE } from "./cloth";

/** The áo tấc's sleeves, as long as the robe itself. */
const LONG: Bags = {
  front: {
    shape:
      "M118 110Q142 112 151 128Q158 143 156.6 161Q143 168.6 126.6 164Q124 152 117.4 141Q124 130 118 110Z",
    outline:
      "M118 110Q142 112 151 128Q158 143 156.6 161Q143 168.6 126.6 164Q124 152 117.4 141",
    ends: [
      [
        [116.6, 139.8],
        [117.4, 141],
        [119.6, 137.4],
        [121, 133.4],
        [121.4, 129],
      ],
    ],
    mouth: [
      [117.4, 141],
      [122.6, 151],
      [126.6, 164],
    ],
    folds: [
      [
        [130, 139],
        [136, 151],
        [138, 170],
      ],
      [
        [144, 137],
        [148, 150],
        [149, 169],
      ],
    ],
    paw: "M90 138H126V180H90Z",
  },
  near: {
    shape:
      "M103 110H122Q129 126 129.4 142Q130.4 154 127 163Q113 169 97.6 163.6Q97.6 151 93.4 140Q104 136 103 110Z",
    outline: "M128.6 135Q131 153 127 163Q113 169 97.6 163.6Q97.6 151 93.4 140",
    ends: [
      [
        [128.8, 136.4],
        [128.6, 135],
        [127.8, 131],
        [126.6, 127],
      ],
      [
        [92.8, 139],
        [93.4, 140],
        [97.6, 137.6],
        [100.4, 134.4],
        [102, 130.6],
      ],
    ],
    mouth: [
      [93.4, 140],
      [96.8, 151],
      [97.6, 163.6],
    ],
    folds: [
      [
        [106, 140],
        [109, 152],
        [109, 171],
      ],
      [
        [119, 136],
        [121, 150],
        [120, 170],
      ],
    ],
    paw: "M60 137H100V180H60Z",
  },
  far: {
    shape: "M88 122Q70 126 64.4 137.6Q63.6 150 57 161.6Q68 167 88 164Z",
    outline: "M88 122Q70 126 64.4 137.6Q63.6 150 57 161.6Q68 167 88 164",
    ends: [],
    mouth: [
      [64.4, 137.6],
      [62.6, 150],
      [57, 161.6],
    ],
    folds: [],
    paw: "M40 130H70V180H40Z",
  },
  behind: {
    shape: "M120 110Q144 112 153 128Q161 144 160.4 161Q146 168 124 165Z",
    outline: "M120 110Q144 112 153 128Q161 144 160.4 161Q146 168 124 165",
    ends: [],
    mouth: [],
    folds: [
      [
        [150, 134],
        [154, 148],
        [154, 170],
      ],
    ],
    paw: "M0 0Z",
  },
};
/** The white one worn under it, and the gold edge round the open end. */
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return (
    line(d, RED.deep, 12, 0.5) +
    line(d, GOLD.base, 9.6) +
    line(d, GOLD.light, 5.2, 0.5) +
    line(d, WHITE.base, 3.6)
  );
};
export const sleeves = bagSleeves({
  bags: LONG,
  raised: {
    fabric: RED,
    ink: INK,
    ease: [2.6, 5.4, 12],
    bow: 4,
    cuff: { fabric: GOLD, share: 0.12, line: WHITE.base },
    crush: 0.5,
  },
  raisedWrist: 0.7,
  shade: SHADE,
  openEnd,
});
