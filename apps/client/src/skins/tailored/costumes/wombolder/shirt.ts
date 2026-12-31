import { path } from "../../../../champion-redesign/kit";
import { buttonedShirt } from "../../buttoned-shirt";
import { drape, sewn } from "../../drape";
import { clothFill } from "../../fabric";
import { stitches } from "../../folds";
import type { Kit } from "../../types";
import { BROWN, HORN, INK, PATCH, SHADE, THREAD } from "./cloth";

/**
 * The farmer's áo cánh: brown homespun, cut wide and straight to the hip, with
 * one patch, neatly sewn.
 */
const patch = (k: Kit) =>
  path(
    "M-6 -5.4Q0 -6.2 6 -5.2Q6.6 0 6 5.4Q0 6 -6 5.2Q-6.6 0 -6 -5.4Z",
    clothFill(k, "patch", PATCH, [-6, -5, 6, 5]),
    ` stroke="${BROWN.deep}" stroke-width="1.2"`,
  ) +
  stitches(
    "M-4.4 -3.8Q0 -4.6 4.4 -3.8Q5 0 4.4 3.9Q0 4.5 -4.4 3.8Q-5 0 -4.4 -3.8Z",
    THREAD,
    0.9,
    1.9,
  );

export const shirt = buttonedShirt({
  cloth: BROWN,
  ink: INK,
  shade: SHADE,
  hem: 150.8,
  button: HORN,
  buttonsAt: [125, 133.4],
  cut: {
    front:
      "M87 107Q78 112 74 121Q70.4 131 69.4 141Q68.4 146.6 66.4 151.8Q82 157.6 100 157.6Q118 157.6 133.6 151.8Q131.6 146.6 130.6 141Q129.6 131 126 121Q122 112 113 107Z",
    side: "M90 107Q80.6 112 76.8 121.6Q73.4 131 72.4 141Q71.4 146.6 69.4 152Q84 157.8 100.6 157.8Q118.4 157.6 133.8 151.4Q131.4 146.6 130 141Q128 130 122.8 120.6Q118.6 112 112 107Z",
  },
  behind: {
    front:
      "M71 144Q68 150 64.4 154.4Q82 160.2 100 160.2Q118 160.2 135.6 154.4Q132 150 129 144Z",
    side: "M74 144Q70.6 150 67.4 154.6Q84 160.4 101 160.4Q119 160.2 135.6 153.8Q132 149 129 144Z",
  },
  on: {
    front: drape([
      [112, 80, 120, 4],
      [121, 74, 126, 5],
      [141, 69.4, 130.6, 5.8],
      [151.8, 66.4, 133.6, 5.8],
    ]),
    side: drape([
      [112, 82, 117, 4],
      [121, 76.8, 123, 5],
      [141, 72.4, 130, 5.8],
      [151.8, 69.4, 133.8, 6],
    ]),
  },
  folds: {
    front: [
      {
        run: [
          [79, 126],
          [82, 136],
          [79, 143],
        ],
        width: 6,
        depth: 0.5,
      },
      {
        run: [
          [120, 126],
          [118, 136],
          [122, 160],
        ],
        width: 7,
        depth: 0.6,
      },
    ],
    side: [
      {
        run: [
          [114, 128],
          [114, 142],
          [119, 160],
        ],
        width: 8,
        depth: 0.65,
      },
    ],
  },
  worn: (k, on, view) =>
    view === "side" ? "" : sewn(patch(k), on.spot(-0.42, 131), 0.92),
});
