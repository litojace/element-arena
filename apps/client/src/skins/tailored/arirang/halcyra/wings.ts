import { line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import { sleevedWings, type WingView } from "../../sleeved-wings";
import type { Kit } from "../../types";
import { openFan, type OpenFan } from "../props/open-fan";
import { FEATHERS, INK, NAVY, SHADE, SKY, WHITE } from "./cloth";

/** The coat's wide sleeves, bound in navy, and the open fan in one wing. */
const SLEEVE: Record<
  WingView,
  { shape: string; end: string; run: readonly Pt[] }
> = {
  front: {
    shape:
      "M113 120Q122 114.6 135 118.6Q147 129 152 149Q140 159.6 115.6 156.4Q109 134 113 120Z",
    end: "M152 149Q140 159.6 115.6 156.4",
    run: [
      [126, 119],
      [135, 134],
      [136, 155],
    ],
  },
  side: {
    shape:
      "M95 121Q104 114 115 119Q126 131 132 150Q116 160.4 91 156Q87.4 134 95 121Z",
    end: "M132 150Q116 160.4 91 156",
    run: [
      [104, 119],
      [114, 134],
      [113, 156],
    ],
  },
  back: {
    shape:
      "M100 114Q118 108 134 115Q145 128 150 150Q132 160 103 156Q95 132 100 114Z",
    end: "M150 150Q132 160 103 156",
    run: [
      [118, 114],
      [129, 132],
      [128, 155],
    ],
  },
};
const sleeve = (k: Kit, name: string, view: WingView) => {
  const { shape, end, run } = SLEEVE[view];
  return k.form(
    shape,
    clothFill(k, name, SKY, [100, 118, 146, 148]),
    fold(k, `${name}f`, run, 7, SKY, { depth: 0.6 }) +
      headShade(k, SKY, SHADE) +
      line(end, SKY.deep, 13, 0.35) +
      line(end, NAVY.deep, 10.4) +
      line(end, NAVY.base, 9) +
      line(end, WHITE.base, 3.4),
  );
};
const FAN: Record<WingView, Omit<OpenFan, "ink">> = {
  front: { foot: [158, 147], reach: 36, lean: 14 },
  side: { foot: [62, 152], reach: 33, lean: -22 },
  back: { foot: [161, 147], reach: 36, lean: 14, back: true },
};
/** In profile it reaches ahead, so that the drum shows behind. */
const REACH: Record<WingView, string> = {
  front: "translate(5 1) rotate(-46 118 124)",
  side: "translate(-6 1) rotate(58 104 124)",
  back: "translate(12 1) rotate(-40 106 120)",
};
export const wings = (dir: RedesignView) =>
  sleevedWings(dir, {
    feathers: FEATHERS,
    sleeve,
    held: (k, view) => slungProp("fan", openFan(k, { ...FAN[view], ink: INK })),
    reach: REACH,
    heldBefore: true,
  });
