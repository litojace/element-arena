import { dot } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { sewn, type Drape } from "../drape";
import { OWN_FURS } from "./props/own-furs";
import { frontOf } from "../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../types";
import { button } from "./props/closures";
import { coatSleeve } from "./props/coat-sleeves";
import { armsOverhead, OVERHEAD, type HeldUp } from "./props/overhead";
import { coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";
import { umbrella } from "./props/umbrella";

const INK = "#12305e";
const BLUE = rubber("#3f8fe0", "#1f4f9c"),
  WHITE = rubber("#f7fbff", "#7f9cc4");
const COAT = coatCut({ hem: 161, flare: 39 });
const { front, side } = ARM_POSES.tidefin;
/** In profile it leans further back, clear of the headband's bow. */
const STICKS: HeldUp = {
  ...OVERHEAD,
  left: { ...OVERHEAD.left, top: [188, 56] },
};
const arms = armsOverhead(
  coatSleeve({ cloth: BLUE, ink: INK, turned: WHITE }),
  { front, side, long: 0.7 },
  { name: "umbrella", fur: OWN_FURS.tidefin },
  (k, long) =>
    umbrella(k, long, {
      panels: [BLUE, WHITE],
      handle: WHITE,
      ink: INK,
      radius: 37,
    }),
  STICKS,
);
/** A few white dots, large enough to be counted. */
const DOTS: readonly (readonly [round: number, down: number])[] = [
  [-0.62, 132],
  [-0.36, 144],
  [-0.68, 153],
  [0.42, 134],
  [0.7, 145],
  [0.4, 154],
];
const dots = (on: Drape, dir: RedesignView) =>
  DOTS.map(([u, v]) => [u + frontOf(dir) * 0.3, v] as const)
    .map(([u, v]) => sewn(dot(0, 0, 3.1, 3.1, WHITE.base), on.spot(u, v)))
    .join("");
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: BLUE,
    ink: INK,
    closed: { drawn: button(WHITE), at: [134, 146] },
    sewnOn: (_, on) => dots(on, dir),
  }) + roundCollar(k, dir, WHITE);

/**
 * Tidefin "Rain Dancer": a blue coat that swings out at the hem, a few white
 * dots on it, and a blue and white umbrella to dance with.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [160.6, 167] },
  ownCrest: true,
  dress: (view) => ({
    ...arms(view),
    body: { over: (k) => coat(k, view.dir) },
  }),
};
