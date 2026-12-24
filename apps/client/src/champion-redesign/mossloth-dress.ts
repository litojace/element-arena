import { sewn, type SleeveCut } from "./plush/sleeve";
import type { Kit } from "./plush/soft";
import type { RedesignView, Sleeve } from "./registry";

/**
 * How costumes are cut for Mossloth: its arms hang to the floor, so a sleeve
 * is long and straight and ends above the claws.
 */
type Cuts = Record<Sleeve["cut"], SleeveCut>;

const FRONT: Cuts = {
  fitted: {
    cloth:
      "M116 119.6Q134.6 119.4 139.8 137.4Q143.4 147 143 155.4Q134 160 122 157Q120.4 149 113.4 141Z",
    edge: "M116 119.6Q134.6 119.4 139.8 137.4Q143.4 147 143 155.4Q134 160 122 157Q120.4 149 113.4 141",
    cuff: "M120.4 151.4Q132 155 143.2 149.6Q145 153.4 144.6 157Q133 162.4 121 159.4Q119.6 155.6 120.4 151.4Z",
    folds: "M137 138q-4.4 1.2 -6.2 4.4M138.6 143.4q-3 .8 -4.4 3",
    light: [0, 118, 0, 160],
  },
  wide: {
    cloth:
      "M116 119.6Q134.6 119.4 139.8 137.4Q146 149 148.4 158Q134.4 164.4 118.4 160.6Q119.4 149 113.4 141Z",
    edge: "M116 119.6Q134.6 119.4 139.8 137.4Q146 149 148.4 158Q134.4 164.4 118.4 160.6Q119.4 149 113.4 141",
    cuff: "M118.6 156Q133 159.6 146.8 153.2Q149.6 157 149.8 160.4Q134.4 167 117 163Q117 159 118.6 156Z",
    folds: "M137 138q-3.6 7 -3.8 14.6M141.4 146q-1.4 3.4 -1.4 7",
    light: [0, 118, 0, 164],
  },
};
const SIDE: Cuts = {
  fitted: {
    cloth:
      "M103 119.6Q90.6 119.4 86.2 134.6Q82.4 146 81 155.4Q90 160.4 101 157.6Q105.4 148 111.6 139.6Q114.8 123 103 119.6Z",
    edge: "M111.6 139.6Q114.8 123 103 119.6Q90.6 119.4 86.2 134.6Q82.4 146 81 155.4Q90 160.4 101 157.6Q105.4 148 111.6 139.6",
    cuff: "M81.4 150.6Q92 155.4 103.2 151.8Q104.2 155.6 102.6 159.6Q91 163 79.8 158.2Q79.8 154 81.4 150.6Z",
    folds: "M89.4 137q4.4 1 6.2 4.2M87.6 142.6q3 .8 4.4 3",
    light: [0, 118, 0, 160],
  },
  wide: {
    cloth:
      "M103 119.6Q90.6 119.4 86.2 134.6Q80 148 77.4 158Q90.6 164.6 105.6 160.6Q106.4 149 111.6 139.6Q114.8 123 103 119.6Z",
    edge: "M111.6 139.6Q114.8 123 103 119.6Q90.6 119.4 86.2 134.6Q80 148 77.4 158Q90.6 164.6 105.6 160.6Q106.4 149 111.6 139.6",
    cuff: "M79 153.2Q91.6 159.6 105.8 156Q107.4 159 107 163Q90.6 167.2 76 160.6Q76.4 156.6 79 153.2Z",
    folds: "M90 137q3 7.4 2.8 15M85 147q1 3 .8 6",
    light: [0, 118, 0, 164],
  },
};

/** What a costume draws over Mossloth's resting arms, by layer. */
export const mosslothSleeves = (k: Kit, dir: RedesignView, sleeve: Sleeve) =>
  dir === "left"
    ? { armL: "", armR: sewn(k, sleeve, SIDE[sleeve.cut], "dressN") }
    : {
        armL: sewn(k, sleeve, FRONT[sleeve.cut], "dressL", true),
        armR: sewn(k, sleeve, FRONT[sleeve.cut], "dressR"),
      };
