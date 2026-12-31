import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bodice } from "../../bodice";
import { clothFill } from "../../fabric";
import { fading } from "../../folds";
import type { Kit } from "../../types";
import { ROUND, sideOf, type Side } from "../jeogori";
import { moss, pores } from "../props/basalt";
import { BASALT, INK, LIT_EDGE, PORE, SHADE } from "./cloth";

/**
 * A stone grandfather's robe: one block of basalt to the ground, two big hands
 * carved on its belly, one above the other, as all of them have.
 */
const CUT: Record<Side, string> = {
  front:
    "M85 105Q77 111 72.6 121Q68.6 134 66.6 148Q65 160 65.6 169Q82 174 100 174Q118 174 134.4 169Q135 160 133.4 148Q131.4 134 127.4 121Q123 111 115 105Z",
  side: "M87 105Q80 111 75.6 121Q71 134 69 148Q67.4 160 67.4 169Q84 174 101 174Q119 174 134.6 169Q135 160 133.4 148Q131.4 134 125 121Q120.6 111 113 105Z",
};
/** A line cut in the stone: dark, its lower lip catching the light. */
const groove = (d: string, wide = 1.7) =>
  `<g transform="translate(.5 1.2)">${line(d, LIT_EDGE, wide, 0.75)}</g>` +
  line(d, PORE, wide, 0.9);
/** A carved hand, reaching across to the viewer's right; `4` broad fingers. */
const HAND =
  "M-26 -4.6Q-12 -8.6 -3 -7.4Q8 -7.2 13.4 -4.6Q15.6 -2.6 13.4 -0.8Q16.6 0.6 14.6 2.8Q15.4 5 12 6Q11.6 8.6 7 8.6Q-6 10.6 -26 6.4";
const FINGERS = "M13 -0.9H1.4M14.2 2.7H2M11.6 5.9H1.4";
const THUMB = "M-5.6 -7.6Q-1.6 -12.4 2.4 -10.6Q3.6 -8 0.4 -5.4";
const hand = (x: number, y: number, way: 1 | -1, turn: number, wide = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${way * wide} 1)">${flat(`${HAND}Z`, LIT_EDGE, 0.42)}${groove(HAND)}${groove(THUMB)}${groove(FINGERS, 1.2)}</g>`;
const CARVED: Record<RedesignView, () => string> = {
  down: () =>
    groove("M84 112Q100 124 116 112") +
    hand(96, 134, 1, 6) +
    hand(104, 153, -1, -4),
  left: () =>
    groove("M80 113Q86 120 100 118") +
    hand(87, 135, -1, -6, 0.8) +
    hand(88, 153, -1, 3, 0.7),
  // Its back is plain, only the hollow between the shoulders.
  up: () => groove("M100 118Q98.6 138 100 158"),
};
const TUFTS: Record<RedesignView, Parameters<typeof moss>[0]> = {
  down: [
    [70, 167, 3.6],
    [76, 169.4, 4.4],
    [83, 170.8, 3.2],
    [128, 168, 3],
  ],
  left: [
    [122, 169, 3.6],
    [128, 167, 4.2],
    [132, 162.6, 3],
  ],
  up: [
    [118, 170, 3.4],
    [125, 168.4, 4.4],
    [131, 165.6, 3.4],
    [73, 168, 3],
  ],
};
export const robe = (dir: RedesignView) => (k: Kit) => {
  const side = sideOf(dir),
    on = ROUND[side];
  return (
    bodice(
      k,
      CUT[side],
      clothFill(k, "robe", BASALT, [70, 116, 130, 156]),
      "",
      {
        fabric: BASALT,
        ink: INK,
        shade: SHADE,
        seam: false,
        sewnOn:
          pores([66, 108, 134, 172], 40, { hole: PORE, lit: LIT_EDGE }) +
          CARVED[dir]() +
          fading(k, "far", on.down(1, 108, 176), 16, BASALT.deep, 0.6, true) +
          line(on.level(168), LIT_EDGE, 1.2, 0.5),
      },
    ) + moss(TUFTS[dir], INK)
  );
};
