import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import { foldedSleeves } from "../folded-sleeves";
import { clothOverTail } from "../tail-room";
import { rainDrops } from "../props/chestnut-touches";
import { linedVent, pleatedBack } from "./props/coat-back";
import { sewn } from "../drape";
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
const HEM_BACK = {
  C: [
    [106, 165.5],
    [98, 164.8],
    [90, 161.8],
    [82.4, 157.7],
  ],
  A: [
    [113, 165],
    [101, 165.6],
    [98.6, 147],
  ],
} as const;
/** How its back takes the tail, for the owner to choose: A slit, C straight across. */
const WAY = "C" as "A" | "C";
const BACK = {
  cloth: RED,
  from: 147,
  hem: 160,
  pull: [
    [92, 150],
    [88, 154],
    [83, 158],
  ],
} as const;
const duffle = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: RED,
    ink: INK,
    back: (kit, on) =>
      WAY === "A"
        ? sewn(toggle(YELLOW, YELLOW.deep), on.spot(0.24, 148), 0.8)
        : pleatedBack(kit, on, BACK) +
          sewn(toggle(YELLOW, YELLOW.deep), on.spot(0, 147), 0.8),
    closed: {
      drawn: toggle(YELLOW, YELLOW.deep),
      at: TOGGLES[dir],
      size: 0.86,
    },
  });
const coat = (k: Kit, dir: RedesignView) =>
  duffle(k, dir) +
  (WAY === "A" && dir === "up"
    ? k.cut(
        linedVent(k, COAT.on.front, BACK, YELLOW, "M98.6 146L102 164H76Z"),
        COAT.shape.front,
      )
    : "") +
  hoodDown(k, dir, RED, YELLOW);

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
      ...(dir === "up" && {
        tail: clothOverTail({
          edge: HEM_BACK[WAY],
          cloth: RED,
          ink: INK,
          turned: RED,
          wide: 2.5,
          straight: WAY === "A",
        }),
      }),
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
