import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Cut } from "../../alma-mexicana/garment";
import { drape } from "../../drape";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { TailoredCostume } from "../../types";
import { EDGE, INK, VELVET } from "../kit/cloth";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { velvet } from "../kit/velvet";

const on: Cut["on"] = {
  front: drape([
    [110, 80, 120, 4],
    [121, 74, 126, 5],
    [145, 69, 131, 5],
    [167, 63, 137, 3],
  ]),
  side: drape([
    [110, 82, 116, 4],
    [121, 77, 123.2, 5],
    [145, 73, 131, 5],
    [167, 70, 137, 3],
  ]),
};
/** Cut away in front from the waist, and its back closed over the tail. */
const FRONT: Cut = {
    shape: {
      front:
        "M85 107Q78 112 74 120.6Q70 132 69 145Q67 157 63 166.4Q71 171 80.4 169Q83 153 100 143Q117 153 119.6 169Q129 171 137 166.4Q133 157 131 145Q130 132 126 120.6Q122 112 115 107Z",
      side: "M88 107Q81 112 77 121.6Q74 131 74.4 142Q92 147 103 168.4Q120 172.4 137.6 166.4Q133 156 130.6 145Q129.6 130 123 120.6Q119 112 112 107Z",
    },
    on,
    hem: 166,
  },
  BACK: Cut = {
    ...FRONT,
    shape: {
      ...FRONT.shape,
      front:
        "M85 107Q78 112 74 120.6Q70 132 69 145Q67 157 63 166.4Q80 172 100 172Q120 172 137 166.4Q133 157 131 145Q130 132 126 120.6Q122 112 115 107Z",
    },
  };
const EDGES: Record<RedesignView, string> = {
  down: "M63 166.4Q71 171 80.4 169Q83 153 100 143Q117 153 119.6 169Q129 171 137 166.4M100 143V108",
  left: "M74.4 142Q92 147 103 168.4Q120 172.4 137.6 166.4M85 143.6Q82 126 84 108",
  up: "M63 166.4Q80 172 100 172Q120 172 137 166.4",
};
/** A small head with two round ears, as its own. */
const ROUND_EARS: Constellation = {
  dots: [
    [-7.4, -7, 2.7],
    [-3.4, -3.6, 1.2],
    [3.2, -3.8, 1.2],
    [7.6, -7.2, 2.4],
    [6.2, 2.4, 1.4],
    [0.4, 6.8, 1.9],
    [-5.8, 2.8, 1.3],
  ],
  runs: [[0, 1, 2, 3, 4, 5, 6, 0]],
};
const DIADEM: Diadem = {
  head: "voltkit",
  brow: 69,
  nape: 77,
  dip: 1.6,
  crystals: [
    { round: 0, tall: 15, wide: 10 },
    { round: -24, tall: 11.4, wide: 8.6, lean: -10 },
    { round: 24, tall: 11.4, wide: 8.6, lean: 10 },
  ],
};
const { front, side, far } = ARM_POSES.voltkit;
const sleeves = pairOfSleeves(
  {
    fabric: VELVET,
    ink: INK,
    ease: [2.6, 3.4, 3.4],
    cuff: { fabric: VELVET, share: 0.2, line: EDGE.base },
  },
  {
    front: endingAt(front, 0.68),
    near: endingAt(side, 0.68),
    far: endingAt(far, 0.68),
  },
);

/** Voltkit "Storm Astronomer": a cutaway tailcoat, a round-eared head on its breast. */
export const VOLTKIT: TailoredCostume = {
  overTail: { hem: [166.4, 171.4], level: true },
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        over: (k) =>
          velvet(k, dir, {
            cut: dir === "up" ? BACK : FRONT,
            edges: EDGES[dir],
            // In profile its arm hides it.
            sign:
              dir === "left"
                ? undefined
                : { of: ROUND_EARS, at: [0.4, 131.4], size: 0.95 },
          }) +
          standCollar(k, dir, {
            cloth: VELVET,
            lining: VELVET.deep,
            edge: EDGE.base,
          }),
      },
      flame: { keep: "", over: (k) => diadem(k, dir, DIADEM) },
    };
  },
};
