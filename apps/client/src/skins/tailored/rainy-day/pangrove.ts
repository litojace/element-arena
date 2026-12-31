import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import { toggle } from "./props/closures";
import { coatSleeve } from "./props/coat-sleeves";
import { armsOverhead } from "./props/overhead";
import { OWN_FURS } from "./props/own-furs";
import { coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";
import { toadstool } from "./props/toadstool";

const INK = "#3c3014";
const CREAM = rubber("#f2e2a8", "#a88a4a"),
  RED = rubber("#d8342c", "#8a1622"),
  PALE = rubber("#fff6ea", "#c4a488");
const COAT = coatCut({ hem: 160, flare: 37 });
const { front, side } = ARM_POSES.pangrove;
const arms = armsOverhead(
  coatSleeve({ cloth: CREAM, ink: INK, turned: RED }),
  { front, side, long: 0.7 },
  { name: "toadstool", fur: OWN_FURS.pangrove, claws: "#fbf1d6" },
  (k, long) => toadstool(k, long, { cap: RED, pale: PALE, radius: 34 }),
);
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: CREAM,
    ink: INK,
    closed: { drawn: toggle(RED, RED.deep), at: [133, 144.5], size: 1.1 },
  }) + roundCollar(k, dir, CREAM);

/**
 * Pangrove "Toadstool Shelter": a cream coat with red toggles, under the
 * largest toadstool in the wood.
 */
export const PANGROVE: TailoredCostume = {
  ownCrest: true,
  dress: (view) => ({
    ...arms(view),
    body: { over: (k) => coat(k, view.dir) },
  }),
};
