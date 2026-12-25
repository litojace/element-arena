import { sleeved, type SleeveCut } from "./plush/sleeve";
import type { Kit } from "./plush/soft";
import type { Layers, RedesignView, Sleeve } from "./registry";

/**
 * How costumes are cut for Mossloth: its arms hang to the floor, so a sleeve
 * is long and straight and ends above the claws.
 */
type Cuts = Record<Sleeve["cut"], SleeveCut>;

/** From the front the arm grows out of the shoulder, as its own does. */
const HANGING: Pick<SleeveCut, "armhole" | "ends" | "paw"> = {
  armhole: "M118.8 141.6Q120 126 116.4 113.4",
  ends: [
    [
      [119.6, 145],
      [118.8, 141.6],
      [118, 138.4],
      [117.8, 135],
      [118.2, 131.6],
    ],
  ],
  paw: "M100 152L160 152L160 200L100 200Z",
};
const FRONT: Cuts = {
  fitted: {
    ...HANGING,
    cloth:
      "M112 112.4Q133.6 117 139.8 137.4Q143.4 147 143 155.4Q134 160 122 157Q120.8 149 118.8 141.6Q120 126 116.4 113.4Z",
    edge: "M112 112.4Q133.6 117 139.8 137.4Q143.4 147 143 155.4Q134 160 122 157Q120.8 149 118.8 141.6",
    cuff: "M120.4 151.4Q132 155 143.2 149.6Q145 153.4 144.6 157Q133 162.4 121 159.4Q119.6 155.6 120.4 151.4Z",
    folds: "M137 138q-4.4 1.2 -6.2 4.4M138.6 143.4q-3 .8 -4.4 3",
    light: [0, 118, 0, 160],
  },
  wide: {
    ...HANGING,
    cloth:
      "M112 112.4Q133.6 117 139.8 137.4Q146 149 148.4 158Q134.4 164.4 118.4 160.6Q119.8 150 118.8 141.6Q120 126 116.4 113.4Z",
    edge: "M112 112.4Q133.6 117 139.8 137.4Q146 149 148.4 158Q134.4 164.4 118.4 160.6Q119.8 150 118.8 141.6",
    cuff: "M118.6 156Q133 159.6 146.8 153.2Q149.6 157 149.8 160.4Q134.4 167 117 163Q117 159 118.6 156Z",
    folds: "M137 138q-3.6 7 -3.8 14.6M141.4 146q-1.4 3.4 -1.4 7",
    light: [0, 118, 0, 164],
  },
};
/** In profile it is open at the shoulder: each line starts on the body. */
const ACROSS: Pick<SleeveCut, "armhole" | "ends" | "paw"> = {
  armhole:
    "M87.4 131Q90 126.6 93.4 124.8Q100.6 123 101.6 113.4M108.4 144Q114 128 111.6 113.4",
  ends: [
    [
      [86.2, 134.6],
      [87.4, 131],
      [88.8, 128],
      [90.8, 125.2],
      [93.2, 122.9],
    ],
    [
      [106.8, 147],
      [108.4, 144],
      [110.4, 140.6],
      [111.8, 136.8],
      [112.4, 133],
    ],
  ],
  paw: "M60 152L112 152L112 200L60 200Z",
};
const SIDE: Cuts = {
  fitted: {
    ...ACROSS,
    cloth:
      "M111.6 113.4L101.6 113.4Q100.6 123 93.4 124.8Q88.4 127 86.2 134.6Q82.4 146 81 155.4Q90 160.4 101 157.6Q105.4 148 111.6 139.6Q113.6 126 111.6 113.4Z",
    edge: "M87.4 131Q82.6 144 81 155.4Q90 160.4 101 157.6Q104 150.6 108.4 144",
    cuff: "M81.4 150.6Q92 155.4 103.2 151.8Q104.2 155.6 102.6 159.6Q91 163 79.8 158.2Q79.8 154 81.4 150.6Z",
    folds: "M89.4 137q4.4 1 6.2 4.2M87.6 142.6q3 .8 4.4 3",
    light: [0, 118, 0, 160],
  },
  wide: {
    ...ACROSS,
    cloth:
      "M111.6 113.4L101.6 113.4Q100.6 123 93.4 124.8Q88.4 127 86.2 134.6Q80 148 77.4 158Q90.6 164.6 105.6 160.6Q106.4 149 111.6 139.6Q113.6 126 111.6 113.4Z",
    edge: "M87.4 131Q80.6 146 77.4 158Q90.6 164.6 105.6 160.6Q106 151 108.4 144",
    cuff: "M79 153.2Q91.6 159.6 105.8 156Q107.4 159 107 163Q90.6 167.2 76 160.6Q76.4 156.6 79 153.2Z",
    folds: "M90 137q3 7.4 2.8 15M85 147q1 3 .8 6",
    light: [0, 118, 0, 164],
  },
};

/** Mossloth's resting arms in a costume's sleeves, by layer. */
export const mosslothSleeves = (
  k: Kit,
  dir: RedesignView,
  sleeve: Sleeve,
  { armL = "", armR = "" }: Pick<Layers, "armL" | "armR">,
): Layers =>
  dir === "left"
    ? { armL, armR: sleeved(k, armR, sleeve, SIDE[sleeve.cut], "dressN") }
    : {
        armL: sleeved(k, armL, sleeve, FRONT[sleeve.cut], "dressL", true),
        armR: sleeved(k, armR, sleeve, FRONT[sleeve.cut], "dressR"),
      };
