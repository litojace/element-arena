import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { OWN_FURS } from "./props/own-furs";
import type { Kit, TailoredCostume } from "../types";
import { button } from "./props/closures";
import { coatSleeve } from "./props/coat-sleeves";
import { armsOverhead } from "./props/overhead";
import { cape, capeCut, coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";
import { umbrella } from "./props/umbrella";

const INK = "#4a1410";
const RED = rubber("#d8342c", "#8a1622"),
  CREAM = rubber("#ffe9b0", "#b07a3c"),
  AMBER = rubber("#ffb347", "#b8601a"),
  WOOD = rubber("#a8693a", "#5e3418");
const COAT = coatCut({ hem: 160, flare: 37 }),
  CAPE = capeCut({ hem: 131, flare: 41 });
const { front, side } = ARM_POSES.cindrake;
const arms = armsOverhead(
  coatSleeve({ cloth: RED, ink: INK }),
  { front, side, long: 0.7 },
  { name: "umbrella", fur: OWN_FURS.cindrake },
  (k, long) =>
    umbrella(k, long, {
      panels: [RED, AMBER],
      handle: WOOD,
      ink: INK,
      radius: 37,
    }),
);
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: RED,
    ink: INK,
    closed: { drawn: button(CREAM), at: [142, 153] },
  });
const overShoulders = (k: Kit, dir: RedesignView) =>
  cape(k, dir, { cut: CAPE, cloth: RED }) + roundCollar(k, dir, RED);

/**
 * Cindrake "Dry Ember": a red coat with a cape over its shoulders, big cream
 * buttons, and a red and amber umbrella to keep the fire in.
 */
export const CINDRAKE: TailoredCostume = {
  overTail: { hem: [159.8, 165.8] },
  bareWrists: true,
  onShoulders: true,
  dress: (view) => {
    const { dir } = view,
      behind = dir === "up";
    return {
      ...arms(view),
      body: {
        over: (k) => coat(k, dir) + (behind ? overShoulders(k, dir) : ""),
      },
      ...(!behind && { shoulder: { over: (k) => overShoulders(k, dir) } }),
    };
  },
};
