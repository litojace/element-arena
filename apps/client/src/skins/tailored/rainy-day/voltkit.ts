import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { sleevesHanging } from "./props/coat-sleeves";
import { clothOverTail } from "../tail-room";
import type { Kit, TailoredCostume } from "../types";
import { halfBelt, pleatedBack } from "./props/coat-back";
import { button, toggle } from "./props/closures";
import { coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";
import { souwester, type Souwester } from "./props/souwester";

const INK = "#4a2c10";
const YELLOW = rubber("#ffd23f", "#c07a14"),
  BLUE = rubber("#2f6fb8", "#173a72"),
  CREAM = rubber("#fff1cf", "#a9793c");
const COAT = coatCut({ hem: 156, flare: 35.4 });
/** Cut longer in the middle of the back, down over the root of the tail. */
const COAT_BACK = coatCut({ hem: 156, flare: 35.4, sag: 12 });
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
/** Its hem behind, laid over the tail. */
const HEM_BACK = [
  [106, 167.8],
  [97, 165.8],
  [88.6, 158],
  [80, 150],
] as const;
const BACK = {
  cloth: YELLOW,
  from: 136,
  hem: 156,
  pull: [
    [90, 146],
    [87, 150],
    [82, 154],
  ],
} as const;
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: dir === "up" ? COAT_BACK : COAT,
    cloth: YELLOW,
    ink: INK,
    edge: BLUE,
    back: (kit, on) =>
      pleatedBack(kit, on, BACK) +
      halfBelt(on, BACK, [134, 140, 0.5], button(CREAM)),
    closed: { drawn: toggle(CREAM, BLUE.base), at: [133, 145] },
  });
const slicker = (k: Kit, dir: RedesignView) =>
  coat(k, dir) + roundCollar(k, dir, BLUE);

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
      ...(dir === "up" && {
        tail: clothOverTail({
          edge: HEM_BACK,
          cloth: YELLOW,
          ink: INK,
          turned: BLUE,
          wide: 2.5,
        }),
      }),
    };
  },
};
