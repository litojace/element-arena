import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../champion-redesign/plush/shadopus";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import type { SleevedArm } from "../pair-of-sleeves";
import { button } from "./props/closures";
import { sleevesHanging } from "./props/coat-sleeves";
import { cape, capeCut, coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";
import { umbrellaHat, type UmbrellaHat } from "./props/umbrella-hat";

const INK = "#221650";
const VIOLET = rubber("#7a5ad8", "#42288c"),
  GOLD = rubber("#ffd23f", "#b8761a");
const COAT = coatCut({ hem: 156, flare: 34 }),
  CAPE = capeCut({ hem: 132, flare: 40 });
const onArm = (spine: SleevedArm["spine"]): SleevedArm => ({ spine, wrist: 1 });
/** Past the cuffs its arms are bare, or no suckers would show. */
const sleeves = sleevesHanging(
  { cloth: VIOLET, ink: INK, turned: GOLD },
  { front: onArm(REACH), side: onArm(NEAR_REACH), far: onArm(FAR_REACH) },
  0.46,
);
const HAT: UmbrellaHat = {
  head: "shadopus",
  panels: [VIOLET, GOLD],
  knob: GOLD,
  y: 56,
  reach: 14,
  tall: 32,
};
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: VIOLET,
    ink: INK,
    closed: { drawn: button(GOLD), at: [142] },
  });
const overShoulders = (k: Kit, dir: RedesignView) =>
  cape(k, dir, { cut: CAPE, cloth: VIOLET, edge: GOLD }) +
  roundCollar(k, dir, VIOLET);

/**
 * Shadopus "Brolly Top": a violet cape coat edged in gold, and a violet and
 * gold umbrella for a hat: every arm stays free.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: [156, 162] },
  onShoulders: true,
  dress: (view) => {
    const { dir } = view,
      behind = dir === "up";
    return {
      // Its arms are drawn the same when they are raised.
      ...sleeves({ ...view, arms: "rest" }),
      body: {
        over: (k) => coat(k, dir) + (behind ? overShoulders(k, dir) : ""),
      },
      ...(!behind && { shoulder: { over: (k) => overShoulders(k, dir) } }),
      flame: { keep: "", over: (k) => umbrellaHat(k, dir, HAT) },
    };
  },
};
