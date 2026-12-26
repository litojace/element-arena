import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { CLOTH, WRAP } from "./cloth";

/**
 * A plain hood: down both cheeks to the shoulders, its tip fallen back a
 * little, open at the face from the brow to under the chin.
 */
interface HoodCut {
  shape: string;
  /** Round the face; from behind, along the neck. */
  edge: string;
  folds: string;
  /** Its far, shaded side. */
  shade: string;
}
/** Between the hood's own sides. */
const HEAD = {
  down: "M52 20H149V130H52Z",
  left: "M44 20H140V130H44Z",
};
const CUT: Record<RedesignView, HoodCut> = {
  down: {
    shape:
      "M63 121Q50 108 49.6 88Q51 58 74 43Q88 35 99 29Q112 25 121 32Q118 36 121 40Q148 56 150.4 88Q150 108 137 121Q130 122 126 118Q139 109 139 94Q138 72 100 71Q62 72 61 94Q61 109 74 118Q70 122 63 121Z",
    edge: "M71 119.6Q61 109 61 94Q62 72 100 71Q138 72 139 94Q139 109 129 119.6",
    folds: "M112 35Q94 42 80 58M118 41Q128 50 134 63",
    shade:
      "M121 40Q148 56 150.4 88Q150 108 137 121Q146 104 140 82Q134 58 121 40Z",
  },
  left: {
    shape:
      "M53 75Q58 53 78 41Q98 30 116 28Q130 28 137 36Q132 39 133 43Q151 60 150.6 90Q148 112 128 122Q112 126 99 122Q111 110 109 95Q105 80 84 76Q66 73 53 75Z",
    edge: "M53 75.4Q66 73 84 76Q105 80 109 95Q111 110 99 122",
    folds: "M127 34Q106 42 92 60M131 43Q138 56 140 74",
    shade:
      "M133 43Q151 60 150.6 90Q148 112 128 122Q143 104 141 82Q140 60 133 43Z",
  },
  up: {
    shape:
      "M63 121Q50 108 49.6 88Q51 58 79 40Q82 36 79 32Q88 25 101 29Q112 35 126 43Q149 58 150.4 88Q150 108 137 121Q118 127 100 127Q82 127 63 121Z",
    edge: "M63 121Q82 127 100 127Q118 127 137 121",
    folds: "M88 35Q102 46 122 60M84 41Q72 50 66 63M88 41Q98 76 99 116",
    shade:
      "M126 43Q149 58 150.4 88Q150 108 137 121Q143 102 140 82Q136 58 126 43Z",
  },
};
/** The champion's own mask is tied under the hood: no knot shows past it. */
export const underHood = (dir: RedesignView) =>
  dir === "up" ? CUT.up.shape : HEAD[dir];
export const hood = (k: Kit, dir: RedesignView) => {
  const { shape, edge, folds, shade } = CUT[dir];
  return `<g data-hat="worn">${k.form(
    shape,
    clothFill(k, "hood", CLOTH, [58, 40, 142, 100]),
    flat(shade, CLOTH.deep, 0.5) +
      line(folds, CLOTH.deep, 3.4, 0.7) +
      line(folds, CLOTH.light, 1, 0.45) +
      line(edge, WRAP.deep, 11) +
      line(edge, WRAP.base, 8.4),
    { extra: ' stroke-linejoin="round"' },
  )}</g>`;
};
