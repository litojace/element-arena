import { smooth, type Pt } from "../../../../champion-redesign/kit";
import { bodice } from "../../bodice";
import { clothFill } from "../../fabric";
import { fold, headShade, hem } from "../../folds";
import { type Kit } from "../../types";
import { BLUE, GOLD, GOLD_LIT, INK } from "./cloth";

/** The shirt worn open over the belly, its panels swinging out as it dances. */
export const OPEN = {
  front: [
    {
      shape:
        "M92 107Q80 111 75 120.6Q70.6 132 68.6 143Q66 154 58.6 162Q68 168.4 80 167.6Q84.6 156 84 144Q84 130 95 116Z",
      span: [66, 122, 90, 134],
      folds: [
        [
          [
            [78, 124],
            [76.6, 142],
            [71, 166],
          ],
          5.4,
          0.6,
        ],
      ],
      rim: [
        [95, 114],
        [85.4, 129],
        [84.2, 146],
        [79.6, 168],
      ],
      foot: [
        [58, 160.4],
        [68, 166.2],
        [81, 165.6],
      ],
    },
    {
      shape:
        "M108 107Q120 111 125 120.6Q129.4 132 131.4 143Q134 154 141.4 162Q132 168.4 120 167.6Q115.4 156 116 144Q116 130 105 116Z",
      span: [112, 122, 138, 134],
      folds: [
        [
          [
            [121, 124],
            [122.6, 142],
            [129, 166],
          ],
          6,
          0.75,
        ],
      ],
      rim: [
        [105, 114],
        [114.6, 129],
        [115.8, 146],
        [120.4, 168],
      ],
      foot: [
        [142, 160.4],
        [132, 166.2],
        [119, 165.6],
      ],
    },
  ],
  side: [
    {
      shape:
        "M88 108Q80 113 77.4 121.6Q73 134 71.6 144Q69.6 154 62 161.4Q68 165.8 74.6 166Q80 154 79.6 142Q80 128 90 117Z",
      span: [70, 122, 86, 132],
      folds: [],
      rim: [
        [90, 115],
        [81.2, 128],
        [80, 144],
        [74, 167],
      ],
      foot: [
        [61, 160],
        [68, 164.4],
        [75, 164.4],
      ],
    },
    {
      shape:
        "M96 107Q92 116 95.6 128Q98 146 94 166.6Q118 170.6 139 161.6Q131 152 128.8 142Q128 130 122.6 120.6Q118.6 112 112 107Z",
      span: [92, 120, 134, 140],
      folds: [
        [
          [
            [112, 126],
            [114, 144],
            [122, 168],
          ],
          8,
          0.66,
        ],
        [
          [
            [103, 136],
            [104, 150],
            [103, 169],
          ],
          5,
          0.5,
        ],
      ],
      rim: [
        [94.4, 112],
        [95.4, 128],
        [97, 146],
        [93.4, 168],
      ],
      foot: [
        [93, 164.4],
        [117, 168],
        [140, 159.6],
      ],
    },
  ],
} as const satisfies Record<string, readonly OpenPanel[]>;
interface OpenPanel {
  shape: string;
  span: readonly [number, number, number, number];
  folds: readonly (readonly [readonly Pt[], number, number])[];
  /** The open edge, faced in gold; and the hem. */
  rim: readonly Pt[];
  foot: readonly Pt[];
}
export const openPanel =
  (k: Kit, side: boolean) =>
  ({ shape, span, folds, rim, foot }: OpenPanel, i: number) => {
    const fill = clothFill(k, `panel${i}`, BLUE, span);
    const cloth = folds
      .map(([points, width, depth], j) =>
        fold(k, `p${i}${j}`, points, width, BLUE, { depth }),
      )
      .join("");
    const sewnOn =
      hem(smooth(foot, false), BLUE, GOLD, GOLD_LIT, 1.5) +
      hem(smooth(rim, false), BLUE, GOLD, GOLD_LIT, 1.7);
    return side
      ? k.form(shape, fill, cloth + sewnOn + headShade(k, BLUE))
      : bodice(k, shape, fill, cloth, {
          sewnOn,
          fabric: BLUE,
          ink: INK,
          shoulders: "first",
        });
  };
