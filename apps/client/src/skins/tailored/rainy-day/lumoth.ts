import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { OWN_FURS } from "./props/own-furs";
import type { Kit, TailoredCostume } from "../types";
import { button } from "./props/closures";
import { coatSleeve } from "./props/coat-sleeves";
import { longLeaf } from "./props/long-leaf";
import { armsOverhead, OVERHEAD, type HeldUp } from "./props/overhead";
import { cape, capeCut, coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";

const INK = "#143a2a";
const GREEN = rubber("#2f9a58", "#155c38"),
  WHITE = rubber("#ffffff", "#8fb8a8"),
  LEAF = rubber("#5fbf5a", "#2c7a3c");
const COAT = coatCut({ hem: 160, flare: 37 }),
  CAPE = capeCut({ hem: 131, flare: 41 });
/** Closer in than an umbrella: all of the leaf is on its outer side. */
const STEM: HeldUp = {
  ...OVERHEAD,
  down: { ...OVERHEAD.down, top: [25, 34] },
  up: { ...OVERHEAD.up, top: [175, 34] },
};
const { front, side } = ARM_POSES.lumoth;
const arms = armsOverhead(
  coatSleeve({ cloth: GREEN, ink: INK, turned: WHITE }),
  { front, side, long: 0.7 },
  { name: "leaf", fur: OWN_FURS.lumoth },
  (k, long, dir) =>
    // Its tip hangs outward, away from the head.
    longLeaf(k, long, {
      green: LEAF,
      ink: INK,
      reach: 45,
      half: 13,
      way: dir === "down" ? -1 : 1,
    }),
  STEM,
);
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: GREEN,
    ink: INK,
    edge: WHITE,
    closed: { drawn: button(WHITE), at: [142, 153] },
  });
const overShoulders = (k: Kit, dir: RedesignView) =>
  cape(k, dir, { cut: CAPE, cloth: GREEN, edge: WHITE }) +
  roundCollar(k, dir, WHITE);

/**
 * Lumoth "Dewdrop": a leaf green coat trimmed in white with a little cape and a round white collar,
 * and one long pointed leaf held over it by the stem.
 */
export const LUMOTH: TailoredCostume = {
  ownCrest: true,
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
