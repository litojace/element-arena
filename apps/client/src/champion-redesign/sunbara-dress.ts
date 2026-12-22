import type { Kit } from "./plush/soft";
import { sewn, type SleeveCut } from "./plush/sleeve";
import type { Redesign, RedesignView, Sleeve } from "./registry";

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

const FRONT: Cuts = {
  fitted: {
    cloth:
      "M128 116.6Q149.4 122.6 148.4 142.4Q144.2 157.4 126 157.8L121 141.4Q126.6 140 126 131Z",
    edge: "M131 117.6Q149.4 122.6 148.4 142.4Q144.2 157.4 126 157.8L121 141.4Q126.6 140 126 131Q125.4 121 128.4 117.4",
    cuff: "M125.6 139.6Q129.8 148 128.8 157.6Q125.6 159.4 121.8 158.8Q122 149 118.6 141.4Q121.8 139 125.6 139.6Z",
    folds: "M144.6 144q-4.6 .8 -6.8 3.8M143.2 149q-3.2 .6 -4.8 2.8",
    light: [0, 116, 0, 160],
  },
  wide: {
    cloth:
      "M128 116.6Q149.4 122.6 149 142.6Q150.6 157 138.6 164.8Q131 167.4 126 160.6L120.6 141Q126.6 139.6 126 131Z",
    edge: "M131 117.6Q149.4 122.6 149 142.6Q150.6 157 138.6 164.8Q131 167.4 126 160.6L120.6 141Q126.6 139.6 126 131Q125.4 121 128.4 117.4",
    cuff: "M124.6 139.2Q126.8 150.4 130 158.4Q133 161.8 138.4 160.2Q140.4 163.6 139 165.8Q130 169 125.2 161.4Q122.6 150 118.8 141.4Q121 138.6 124.6 139.2Z",
    folds: "M145.4 144q-3.4 7 -4.2 14M140 146q-2.8 5 -3 9.6",
    light: [0, 116, 0, 168],
  },
};
/** From behind only the upper arm shows, folded round to the front. */
const BEHIND_ARM: SleeveCut = {
  cloth: "M127 117Q149 119 153 140Q153.2 153 143.4 155.2Q131.6 155.2 127 142Z",
  edge: "M131 117.2Q149 119 153 140Q153.2 153 143.4 155.2Q131.6 155.2 127 142",
  cuff: "",
  folds: "M149 140q-4.4 1 -6.4 4M148 146q-3 .6 -4.4 2.8",
  light: [0, 116, 0, 158],
};
const SIDE: Cuts = {
  fitted: {
    cloth:
      "M101.4 122.6Q111 117.6 121 123.6Q122.4 147 102.6 155.2L95.6 139.6Q101.6 137.2 101.8 132Z",
    edge: "M121 123.6Q122.4 147 102.6 155.2L95.6 139.6Q101.6 137.2 101.8 130",
    cuff: "M99.8 137Q105.4 146 106.4 155Q103 157.6 99.2 157.4Q98 148 93.2 140.4Q96 137.2 99.8 137Z",
    folds: "M117.8 139q-4.8 .2 -7.6 3.2M115.8 144q-3.4 .4 -5.4 2.6",
    light: [0, 118, 0, 160],
  },
  wide: {
    cloth:
      "M101.4 122.6Q111 117.6 121 123.6Q124.4 151 110.4 162Q102.6 165.4 98 158.6L95.2 139.4Q101.6 137.2 101.8 132Z",
    edge: "M121 123.6Q124.4 151 110.4 162Q102.6 165.4 98 158.6L95.2 139.4Q101.6 137.2 101.8 130",
    cuff: "M99.2 137Q101.6 148 102.4 156.4Q105 160 110 158.6Q112 161.4 111 163.8Q101.2 166.8 97.2 159Q96.4 148.6 93.2 140.4Q95.6 137.2 99.2 137Z",
    folds: "M118.4 140q-4.2 7 -8 13.8M113.4 140q-3 5 -5.6 9.4",
    light: [0, 118, 0, 166],
  },
};

/** What a costume draws over Sunbara's resting arms, by layer. */
export function sunbaraSleeves(k: Kit, dir: RedesignView, sleeve: Sleeve) {
  if (dir === "left")
    return { armL: "", armR: sewn(k, sleeve, SIDE[sleeve.cut], "sleeve") };
  const worn = dir === "up" ? { ...sleeve, trim: null } : sleeve;
  const cut = dir === "up" ? BEHIND_ARM : FRONT[sleeve.cut];
  return {
    armL: sewn(k, worn, cut, "sleeveL", true),
    armR: sewn(k, worn, cut, "sleeveR"),
  };
}
