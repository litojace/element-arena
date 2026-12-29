import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import { coatSleeve } from "./props/coat-sleeves";
import { hoodDown } from "./props/hood-down";
import { bigLeaf } from "./props/leaf";
import { armsOverhead } from "./props/overhead";
import { OWN_FURS } from "./props/own-furs";
import { cape, capeCut } from "./props/raincoat";
import { rubber } from "./props/rubber";

const INK = "#1f3a22";
const GREEN = rubber("#5fae5a", "#2a6a38"),
  CREAM = rubber("#fff3c4", "#b08a4c"),
  PAD = rubber("#8fd05a", "#3f8a3a");
const PONCHO = capeCut({ hem: 146, flare: 45, sag: 14 });
const { front, side } = ARM_POSES.terradon;
const arms = armsOverhead(
  coatSleeve({ cloth: GREEN, ink: INK }),
  { front, side, long: 0.66 },
  { name: "lily-pad", fur: OWN_FURS.terradon },
  (k, long) => bigLeaf(k, long, { green: PAD, ink: INK, radius: 33 }),
);
const poncho = (k: Kit, dir: RedesignView) =>
  cape(k, dir, { cut: PONCHO, cloth: GREEN, edge: CREAM }) +
  hoodDown(k, dir, GREEN, CREAM);

/**
 * Terradon "Lily Pad": a wide green poncho with a cream edge, and a lily pad
 * from the pond held up over it.
 */
export const TERRADON: TailoredCostume = {
  ownCrest: true,
  onShoulders: true,
  dress: (view) => {
    const { dir } = view,
      drawn = { over: (k: Kit) => poncho(k, dir) };
    return {
      ...arms(view),
      ...(dir === "up" ? { body: drawn } : { shoulder: drawn }),
    };
  },
};
