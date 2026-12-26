import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { bagSleeves, type Bag, type Bags } from "../../bag-sleeves";
import { BLUE, INK, SHADE, WHITE } from "./cloth";

/** A bathing robe's sleeves: square and short, open wide at the paw. */
export const SHORT_BAGS: Bags = {
  front: {
    shape:
      "M118 110Q142 112 150 127Q155 139 154.6 152Q142 159.4 127.4 156Q124 148 117.4 141Q124 130 118 110Z",
    outline:
      "M118 110Q142 112 150 127Q155 139 154.6 152Q142 159.4 127.4 156Q124 148 117.4 141",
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
      [123, 148],
      [127.4, 156],
    ],
    folds: [
      [
        [132, 136],
        [137, 147],
        [139, 162],
      ],
    ],
    paw: "M90 138H126V180H90Z",
  },
  near: {
    shape:
      "M103 110H122Q128.6 126 128.8 139Q129 148 126 155.4Q112 160.6 97.6 156Q97 147 93.4 140Q104 136 103 110Z",
    outline:
      "M128.4 134Q129.6 147 126 155.4Q112 160.6 97.6 156Q97 147 93.4 140",
    ends: [
      [
        [128.6, 135.4],
        [128.4, 134],
        [127.6, 130],
        [126.4, 126],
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
      [96.6, 148],
      [97.6, 156],
    ],
    folds: [
      [
        [111, 137],
        [114, 148],
        [113, 163],
      ],
    ],
    paw: "M60 137H100V180H60Z",
  },
  far: {
    shape: "M88 122Q70 126 64.4 137.6Q63 146 58.6 153.6Q68 158.6 88 157Z",
    outline: "M88 122Q70 126 64.4 137.6Q63 146 58.6 153.6Q68 158.6 88 157",
    ends: [],
    mouth: [
      [64.4, 137.6],
      [62.6, 146],
      [58.6, 153.6],
    ],
    folds: [],
    paw: "M40 130H70V180H40Z",
  },
  behind: {
    shape: "M120 110Q144 112 152 127Q158.4 140 158 152.6Q144 159 124 157Z",
    outline: "M120 110Q144 112 152 127Q158.4 140 158 152.6Q144 159 124 157",
    ends: [],
    mouth: [],
    folds: [],
    paw: "M0 0Z",
  },
};
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return (
    line(d, WHITE.deep, 8, 0.45) + line(d, BLUE, 5) + line(d, WHITE.light, 2.4)
  );
};
/** Its stripes run round the arm, as the cloth is sewn on square. */
const stripes = ({ shape }: Bag) => {
  const [x, y] = shape
    .match(/M(-?[\d.]+) (-?[\d.]+)/)!
    .slice(1)
    .map(Number);
  return line(
    [16, 26, 36]
      .map(
        (down) =>
          `M${x - 40} ${y + down + 4}Q${x + 12} ${y + down - 6} ${x + 50} ${y + down + 6}`,
      )
      .join(""),
    BLUE,
    2.2,
    0.9,
  );
};
export const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: WHITE,
    ink: INK,
    ease: [2.6, 5, 9],
    bow: 4,
    cuff: { fabric: WHITE, share: 0.14, line: BLUE },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
  dyed: stripes,
});
