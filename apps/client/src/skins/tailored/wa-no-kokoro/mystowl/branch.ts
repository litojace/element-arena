import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { wishBamboo, type WishBamboo } from "../../props/wish-bamboo";
import { INK } from "./cloth";

/**
 * The wish branch, stuck in the obi behind: it stands up over the right
 * shoulder and bends out beside the head under its strips.
 */
const FACING: Omit<WishBamboo, "ink"> = {
  run: [
    [94, 142],
    [66, 122],
    [47, 92],
    [35, 72],
    [20, 65],
    [9, 70],
  ],
  joints: [
    [51.4, 101],
    [39.4, 78],
  ],
  tufts: [
    [[39, 77], 62, 0.9],
    [[33, 71], -4],
    [[20, 65], -36],
    [[9, 70], -96, 0.9],
  ],
  strips: [
    [[8, 70], 6],
    [[17, 66], 17],
    [[26, 68], 5],
    [[35, 74], 15],
    [[44, 88], 7],
  ],
};
const over = (one: typeof FACING): typeof FACING => ({
  run: one.run.map(([x, y]) => [200 - x, y]),
  joints: one.joints.map(([x, y]) => [200 - x, y]),
  tufts: one.tufts.map(([[x, y], turn, size]) => [[200 - x, y], -turn, size]),
  strips: one.strips.map(([[x, y], thread]) => [[200 - x, y], thread]),
});
const BRANCH: Record<RedesignView, typeof FACING> = {
  down: FACING,
  up: over(FACING),
  left: {
    run: [
      [122, 146],
      [138, 122],
      [149, 96],
      [160, 78],
      [174, 71],
      [186, 76],
    ],
    joints: [
      [146, 103],
      [157, 82],
    ],
    tufts: [
      [[157, 82], -58, 0.9],
      [[163, 76], 8],
      [[175, 71], 38],
      [[186, 76], 98, 0.9],
    ],
    strips: [
      [[188, 76], 6],
      [[179, 72], 17],
      [[170, 73], 5],
      [[161, 79], 15],
      [[152, 92], 7],
    ],
  },
};
export const branch = (dir: RedesignView) => () =>
  slungProp("wish-bamboo", wishBamboo({ ...BRANCH[dir], ink: INK }));
