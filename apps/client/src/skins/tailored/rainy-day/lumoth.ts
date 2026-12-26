import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { OWN_FURS } from "./props/own-furs";
import type { Kit, TailoredCostume } from "../types";
import { button } from "./props/closures";
import { coatSleeve } from "./props/coat-sleeves";
import { bigLeaf } from "./props/leaf";
import { armsOverhead } from "./props/overhead";
import { cape, capeCut, coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";

const INK = "#1c4a40";
const MINT = rubber("#9fe0c0", "#4a9a82"),
  WHITE = rubber("#ffffff", "#8fb8a8"),
  LEAF = rubber("#5fbf5a", "#2c7a3c");
const COAT = coatCut({ hem: 160, flare: 37 }),
  CAPE = capeCut({ hem: 131, flare: 41 });
const { front, side } = ARM_POSES.lumoth;
const arms = armsOverhead(
  coatSleeve({ cloth: MINT, ink: INK }),
  { front, side, long: 0.7 },
  { name: "leaf", fur: OWN_FURS.lumoth },
  (k, long, dir) =>
    // Its tip hangs outward, away from the head.
    bigLeaf(k, long, {
      green: LEAF,
      ink: INK,
      radius: 28,
      tip: dir === "down" ? -96 : 96,
    }),
);
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: MINT,
    ink: INK,
    closed: { drawn: button(WHITE), at: [142, 153] },
  });
const overShoulders = (k: Kit, dir: RedesignView) =>
  cape(k, dir, { cut: CAPE, cloth: MINT, edge: WHITE }) +
  roundCollar(k, dir, WHITE);

/**
 * Lumoth "Dewdrop": a mint coat with a little cape and a round white collar,
 * and one big leaf held over it by the stem.
 */
export const LUMOTH: TailoredCostume = {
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
