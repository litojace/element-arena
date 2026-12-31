import { line } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import { strawHat, type StrawHat } from "../alma-mexicana/props/straw-hat";
import { button } from "./props/closures";
import { sleevesHanging } from "./props/coat-sleeves";
import { hoodDown } from "./props/hood-down";
import { coatCut, raincoat } from "./props/raincoat";
import { rubber } from "./props/rubber";

const INK = "#4a2412";
const ORANGE = rubber("#ff8a3a", "#b04a14"),
  CREAM = rubber("#fff3d6", "#b8905c"),
  WHITE = rubber("#ffffff", "#b9b0c0");
const COAT = coatCut({ hem: 156, flare: 35.4 });
const sleeves = sleevesHanging(
  { cloth: ORANGE, ink: INK, turned: CREAM },
  ARM_POSES.coilemur,
  0.7,
);
/** Blocked in oilcloth, the crown striped round. */
const BOATER: StrawHat = {
  head: "coilemur",
  straw: ORANGE,
  plaited: false,
  y: 62,
  brim: 11,
  crown: 17,
  cut: [0.9, 0.96],
  dome: 3,
  band: { cloth: WHITE, wide: 5.4 },
  worn: (_, on) => line(on.level(51.5, -0.72, 0.72), WHITE.base, 3.6),
};
const slicker = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: ORANGE,
    ink: INK,
    closed: { drawn: button(CREAM), at: [135, 147] },
  }) + hoodDown(k, dir, ORANGE, CREAM);

/**
 * Coilemur "Puddle Skipper": a short orange slicker, its hood thrown back
 * because the striped boater does the job.
 */
export const COILEMUR: TailoredCostume = {
  overTail: { hem: [157, 162], longer: 4 },
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: { over: (k) => slicker(k, dir) },
      flame: { keep: "", over: (k) => strawHat(k, dir, BOATER) },
    };
  },
};
