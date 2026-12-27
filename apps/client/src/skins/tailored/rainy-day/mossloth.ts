import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import { button } from "./props/closures";
import { sleevesHanging } from "./props/coat-sleeves";
import { leafHat } from "./props/leaf-hat";
import { coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";

const INK = "#24405a";
const SKY = rubber("#8fc7e8", "#4a7ea8"),
  CREAM = rubber("#fff6ea", "#b89a80"),
  LEAF = rubber("#6cc052", "#2f7a38");
const COAT = coatCut({ hem: 162.6, flare: 39 });
const sleeves = sleevesHanging(
  { cloth: SKY, ink: INK },
  ARM_POSES.mossloth,
  0.7,
);
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: SKY,
    ink: INK,
    closed: { drawn: button(CREAM), at: [133, 144.5, 156] },
  }) + roundCollar(k, dir, CREAM);

/**
 * Mossloth "Dozy Drizzle": a long sky-blue coat with cream buttons, and one
 * big leaf that landed on its head and was left there.
 */
export const MOSSLOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: { over: (k) => coat(k, dir) },
      flame: {
        keep: "",
        over: (k) =>
          leafHat(k, dir, { head: "mossloth", green: LEAF, ink: INK }),
      },
    };
  },
};
