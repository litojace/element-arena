import type { Kit } from "./plush/soft";
import { sleeved, type SleeveCut } from "./plush/sleeve";
import type { Layers, Redesign, RedesignView, Sleeve } from "./registry";

/**
 * How costumes are cut for Sunbara: its body is a loaf, wider than the build
 * the soft champions share, and its paws rest lower on the belly.
 */
type Cuts = Record<Sleeve["cut"], SleeveCut>;

/** Half its width at the hips, the tufts of fur within. */
export const SUNBARA_GIRTH = 50;
/** A garment to the hips, in torso-local units (skins/fashion-fits.ts). */
export const SUNBARA_CUT: NonNullable<Redesign["garmentCut"]> = {
  down: "M-29 125Q0 118 29 125Q41 133 43 149L44 158Q22 168 0 164Q-22 168 -44 158L-43 149Q-41 133 -29 125Z",
  left: "M-19 124Q4 114 23 121Q39 126 47 138Q50 147 51.6 157Q38 167 12 166Q-10 167 -27 158Q-31 146 -27 137Q-24 128 -19 124Z",
  up: "M-30 124Q0 114 30 124Q42 133 44 149L45 159Q22 169 0 165Q-22 169 -45 159L-44 149Q-42 133 -30 124Z",
};
/** A robe to the feet: it covers the tufts of fur at the hips. */
export const SUNBARA_ROBE: NonNullable<Redesign["longCut"]> = {
  down: "M-29 125Q0 118 29 125Q41 133 44 148Q47 159 50 168.6Q26 173.4 0 173.4Q-26 173.4 -50 168.6Q-47 159 -44 148Q-41 133 -29 125Z",
  left: "M-19 124Q4 114 23 121Q39 126 48 138Q53.4 153 55 168.4Q32 173.4 11 173.2Q-10 173.2 -31 168.4Q-31 150 -27 137Q-24 128 -19 124Z",
  up: "M-30 124Q0 114 30 124Q42 133 45 148Q48 159 51 168.8Q26 173.8 0 173.8Q-26 173.8 -51 168.8Q-48 159 -45 148Q-42 133 -30 124Z",
};

const FOLDED: Pick<SleeveCut, "armhole" | "ends" | "paw"> = {
  armhole: "M121 141.4Q125 127 122 114.6",
  ends: [
    [
      [120.4, 143.2],
      [121, 141.4],
      [122.4, 138.6],
      [123.2, 135],
      [122.8, 131],
    ],
  ],
  paw: "M90 138L128 138L128 180L90 180Z",
};
const FRONT: Cuts = {
  fitted: {
    ...FOLDED,
    cloth:
      "M122 114.6Q149.6 119.6 148.4 142.4Q144.2 157.4 126 157.8L121 141.4Q125 127 122 114.6Z",
    edge: "M122 114.6Q149.6 119.6 148.4 142.4Q144.2 157.4 126 157.8L121 141.4",
    cuff: "M125.6 139.6Q129.8 148 128.8 157.6Q125.6 159.4 121.8 158.8Q122 149 118.6 141.4Q121.8 139 125.6 139.6Z",
    folds: "M144.6 144q-4.6 .8 -6.8 3.8M143.2 149q-3.2 .6 -4.8 2.8",
    light: [0, 116, 0, 160],
  },
  wide: {
    ...FOLDED,
    cloth:
      "M122 114.6Q149.6 119.6 149 142.6Q150.6 157 138.6 164.8Q131 167.4 126 160.6L120.6 141Q125 127 122 114.6Z",
    edge: "M122 114.6Q149.6 119.6 149 142.6Q150.6 157 138.6 164.8Q131 167.4 126 160.6L120.6 141",
    cuff: "M124.6 139.2Q126.8 150.4 130 158.4Q133 161.8 138.4 160.2Q140.4 163.6 139 165.8Q130 169 125.2 161.4Q122.6 150 118.8 141.4Q121 138.6 124.6 139.2Z",
    folds: "M145.4 144q-3.4 7 -4.2 14M140 146q-2.8 5 -3 9.6",
    light: [0, 116, 0, 168],
  },
};
/** From behind only the upper arm shows, folded round to the front. */
const BEHIND_ARM: SleeveCut = {
  cloth:
    "M122 115Q149 118 153 140Q153.2 153 143.4 155.2Q131.6 155.2 127 142L124 130Z",
  edge: "M122 115Q149 118 153 140Q153.2 153 143.4 155.2Q135.4 155.4 130.6 149.4",
  ends: [
    [
      [132.4, 151.4],
      [130.6, 149.4],
      [128.8, 146],
      [127.4, 142],
      [126.6, 138],
    ],
  ],
  cuff: "",
  folds: "M149 140q-4.4 1 -6.4 4M148 146q-3 .6 -4.4 2.8",
  light: [0, 116, 0, 158],
};
const ACROSS: Pick<SleeveCut, "armhole" | "ends" | "paw"> = {
  armhole: "M121.3 131L120.6 113.4M100.4 135.8Q101.8 132 101.8 113.4",
  ends: [
    [
      [120.8, 134],
      [121.3, 131],
      [121.6, 127.6],
      [121, 124.4],
    ],
    [
      [98.6, 137.8],
      [100.4, 135.8],
      [101.8, 132],
      [102, 128.4],
      [101.8, 125],
    ],
  ],
  paw: "M60 136L106 136L106 178L60 178Z",
};
const SIDE: Cuts = {
  fitted: {
    ...ACROSS,
    cloth:
      "M101.8 113.4L120.6 113.4L121 123.6Q122.4 147 102.6 155.2L95.6 139.6Q101.6 137.2 101.8 132L101.8 113.4Z",
    edge: "M121.3 131Q119.4 148 102.6 155.2L95.6 139.6Q98.8 138.2 100.4 135.8",
    cuff: "M99.8 137Q105.4 146 106.4 155Q103 157.6 99.2 157.4Q98 148 93.2 140.4Q96 137.2 99.8 137Z",
    folds: "M117.8 139q-4.8 .2 -7.6 3.2M115.8 144q-3.4 .4 -5.4 2.6",
    light: [0, 118, 0, 160],
  },
  wide: {
    ...ACROSS,
    cloth:
      "M101.8 113.4L120.6 113.4L121 123.6Q124.4 151 110.4 162Q102.6 165.4 98 158.6L95.2 139.4Q101.6 137.2 101.8 132L101.8 113.4Z",
    edge: "M121.3 131Q122 152.6 110.4 162Q102.6 165.4 98 158.6L95.2 139.4Q98.8 138.2 100.4 135.8",
    cuff: "M99.2 137Q101.6 148 102.4 156.4Q105 160 110 158.6Q112 161.4 111 163.8Q101.2 166.8 97.2 159Q96.4 148.6 93.2 140.4Q95.6 137.2 99.2 137Z",
    folds: "M118.4 140q-4.2 7 -8 13.8M113.4 140q-3 5 -5.6 9.4",
    light: [0, 118, 0, 166],
  },
};

/** Sunbara's resting arms in a costume's sleeves, by layer. */
export function sunbaraSleeves(
  k: Kit,
  dir: RedesignView,
  sleeve: Sleeve,
  { armL = "", armR = "" }: Pick<Layers, "armL" | "armR">,
): Layers {
  // In profile the far arm is behind the belly, and keeps its fur.
  if (dir === "left")
    return {
      armL,
      armR: sleeved(k, armR, sleeve, SIDE[sleeve.cut], "sleeve"),
    };
  const worn = dir === "up" ? { ...sleeve, trim: null } : sleeve;
  const cut = dir === "up" ? BEHIND_ARM : FRONT[sleeve.cut];
  return {
    armL: sleeved(k, armL, worn, cut, "sleeveL", true),
    armR: sleeved(k, armR, worn, cut, "sleeveR"),
  };
}
