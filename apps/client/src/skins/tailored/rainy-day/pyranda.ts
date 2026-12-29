import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import { foldedSleeves } from "../folded-sleeves";
import { rainDrops } from "../props/chestnut-touches";
import { toggle } from "./props/closures";
import { coatSleeve } from "./props/coat-sleeves";
import { duckCap } from "./props/duck-cap";
import { hoodDown } from "./props/hood-down";
import { coatCut, raincoat } from "./props/raincoat";
import { rubber } from "./props/rubber";

const INK = "#4a1410";
const RED = rubber("#e8443a", "#961c26"),
  YELLOW = rubber("#ffd23f", "#c07a14"),
  BILL = rubber("#ff9a3a", "#b8541a");
const COAT = coatCut({ hem: 160, flare: 36.4 });
const sleeves = foldedSleeves({
  cut: coatSleeve({ cloth: RED, ink: INK, turned: YELLOW }),
  wrist: 0.62,
  span: [70, 122, 132, 148],
  shade: [112, 130],
});
/** Above the chestnut and below it, never under it; in profile it hides the upper one. */
const TOGGLES: Record<RedesignView, readonly number[]> = {
  down: [129, 155.6],
  left: [154.6],
  up: [],
};
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: RED,
    ink: INK,
    closed: {
      drawn: toggle(YELLOW, YELLOW.deep),
      at: TOGGLES[dir],
      size: 0.86,
    },
  }) + hoodDown(k, dir, RED, YELLOW);

/**
 * Pyranda "Rubber Ducky": a red duffle coat with yellow toggles, and a rubber
 * duck for a cap: its bill keeps the rain off.
 */
export const PYRANDA: TailoredCostume = {
  heldTouch: rainDrops,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: { over: (k) => coat(k, dir) },
      flame: {
        keep: "",
        over: (k) =>
          duckCap(k, dir, {
            head: "pyranda",
            cloth: YELLOW,
            bill: BILL,
            ink: INK,
          }),
      },
    };
  },
};
