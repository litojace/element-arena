import { buttonedShirt } from "../../buttoned-shirt";
import { drape, sewn } from "../../drape";
import { INK, PEARL, PINK, SHADE } from "./cloth";
import { sewnLotus } from "./embroidery";

/**
 * The áo bà ba of the Mekong delta, taken in at the waist, one small lotus
 * sewn at its hem.
 */
export const shirt = buttonedShirt({
  cloth: PINK,
  ink: INK,
  shade: SHADE,
  hem: 161,
  button: PEARL,
  buttonsAt: [134, 143, 152],
  cut: {
    front:
      "M88 108Q79 112 75 120.6Q72.6 130 73.6 140Q72 151 65.4 161.4Q82 168 100 168Q118 168 134.6 161.4Q128 151 126.4 140Q127.4 130 125 120.6Q121 112 112 108Z",
    side: "M90 108Q81 112 77.4 121.6Q74.8 131 75.8 140.6Q74.4 151 68.4 161.6Q84 168.4 100.6 168.4Q117.6 168.2 133.8 161Q127.6 151 126 140.6Q126.4 130 122.6 120.6Q118.6 112 112 108Z",
  },
  behind: {
    front:
      "M73 150Q70 158 62.6 164.4Q82 170.4 100 170.4Q118 170.4 137.4 164.4Q130 158 127 150Z",
    side: "M76 150Q72 158 65.6 164.4Q84 170.4 101 170.4Q119 170.2 136.6 163.4Q130 157 127 150Z",
  },
  on: {
    front: drape([
      [112, 80, 120, 4],
      [122, 74.6, 125.4, 5],
      [140, 73.6, 126.4, 6],
      [161.4, 65.4, 134.6, 6.6],
    ]),
    side: drape([
      [112, 82, 117, 4],
      [122, 77.4, 123.2, 5],
      [140, 75.8, 126, 6],
      [161.4, 68.4, 133.8, 6.8],
    ]),
  },
  // From the waist, where it is taken in, out to the hem.
  folds: {
    front: [
      {
        run: [
          [77, 126],
          [83, 139],
          [80, 167],
        ],
        width: 7,
        depth: 0.6,
      },
      {
        run: [
          [121, 126],
          [115.6, 140],
          [121, 167],
        ],
        width: 7,
        depth: 0.5,
      },
    ],
    side: [
      {
        run: [
          [116, 128],
          [112, 142],
          [118, 167],
        ],
        width: 8,
        depth: 0.65,
      },
      {
        run: [
          [104, 147],
          [103, 157],
          [104, 170],
        ],
        width: 6,
        depth: 0.45,
      },
    ],
  },
  worn: (_, on, view) =>
    view === "side"
      ? sewn(sewnLotus(), on.spot(0.42, 152), 0.95)
      : sewn(sewnLotus(), on.spot(0.44, 152), 1.1),
});
