import { line } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Drape } from "../drape";
import type { Kit, TailoredCostume } from "../types";
import { button } from "./props/closures";
import { sleevesHanging } from "./props/coat-sleeves";
import { coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";
import { umbrellaHat, type UmbrellaHat } from "./props/umbrella-hat";

const INK = "#2c2358";
const LILAC = rubber("#b79af0", "#6a4cb4"),
  CREAM = rubber("#fff3a8", "#b0923c"),
  PALE = rubber("#f4eaff", "#9c86cc");
const COAT = coatCut({ hem: 162, flare: 38 });
const sleeves = sleevesHanging(
  { cloth: LILAC, ink: INK },
  ARM_POSES.auralynx,
  0.7,
);
const HAT: UmbrellaHat = {
  head: "auralynx",
  panels: [LILAC, PALE],
  knob: CREAM,
  y: 58,
  reach: 15,
  tall: 30,
};
/** A belt of the coat's own cloth, tied in at the waist. */
const belt = (on: Drape) =>
  line(on.level(147), LILAC.deep, 7.4) +
  line(on.level(147), LILAC.base, 5.2) +
  line(on.level(145.4), LILAC.light, 1.1, 0.8);
const trench = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: LILAC,
    ink: INK,
    closed: { drawn: button(CREAM), at: [134, 147] },
    sewnOn: (_, on) => belt(on),
  }) + roundCollar(k, dir, LILAC);

/**
 * Auralynx "Drizzle Duelist": a lilac trench coat belted at the waist, and a
 * little umbrella worn as a hat: both paws stay free.
 */
export const AURALYNX: TailoredCostume = {
  overTail: { hem: [163, 168], longer: 1 },
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: { over: (k) => trench(k, dir) },
      flame: { keep: "", over: (k) => umbrellaHat(k, dir, HAT) },
    };
  },
};
