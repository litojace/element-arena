import type { Pt } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { sleevesHanging } from "./props/coat-sleeves";
import { withTailRoom } from "../tail-room";
import type { Kit, TailoredCostume } from "../types";
import { toggle } from "./props/closures";
import { coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";
import { souwester, type Souwester } from "./props/souwester";

const INK = "#4a2c10";
const YELLOW = rubber("#ffd23f", "#c07a14"),
  BLUE = rubber("#2f6fb8", "#173a72"),
  CREAM = rubber("#fff1cf", "#a9793c");
const COAT = coatCut({ hem: 156, flare: 35.4 });
const sleeves = sleevesHanging(
  { cloth: YELLOW, ink: INK, turned: BLUE },
  ARM_POSES.voltkit,
  0.7,
);
const HAT: Souwester = {
  head: "voltkit",
  cloth: BLUE,
  band: YELLOW,
  brow: 60,
  nape: 70,
  top: 34,
  brim: { out: 9, front: 7, behind: 22 },
};
/** Its back vent, open round the tail. */
const VENT: readonly Pt[] = [
  [79, 163],
  [81.6, 147],
  [89, 140.4],
  [99.4, 138.2],
  [109, 141.8],
  [114, 149.5],
  [117.2, 164],
];
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: YELLOW,
    ink: INK,
    edge: BLUE,
    closed: { drawn: toggle(CREAM, BLUE.base), at: [133, 145] },
  });
const slicker = (k: Kit, dir: RedesignView) =>
  (dir === "up"
    ? withTailRoom(k, coat(k, dir), {
        shape: COAT.shape.front,
        edge: VENT,
        cloth: YELLOW,
        turned: BLUE,
        wide: 2.5,
      })
    : coat(k, dir)) + roundCollar(k, dir, BLUE);

/**
 * Voltkit "Puddle Jumper": a short yellow slicker with a blue collar and two
 * toggles, and a blue sailor's rain hat between its ears.
 */
export const VOLTKIT: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: { over: (k) => slicker(k, dir) },
      flame: { keep: "", over: (k) => souwester(k, dir, HAT) },
    };
  },
};
