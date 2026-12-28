import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { tied } from "../bow";
import { GREEN } from "../cloth";
import { SLEEVES, teaCostume } from "../costume";
import { ANKLE } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { puffs } from "../knots";
import { blossom, INK, PRINT } from "./blossom";

const { front, side } = ARM_POSES.mossloth;
/** Mossloth "Chrysanthemum Tea": long lazy sleeves, the obi tied over the moss. */
export const MOSSLOTH = teaCostume({
  dye: GREEN.matcha,
  ink: INK,
  fit: ANKLE,
  printed: hemPrint(PRINT),
  sleeves: SLEEVES.long,
  arms: { front, near: side },
  bow: tied(puffs, { up: [100, 142.6], left: [158, 138.6] }),
  overBack: {
    up: [
      [59.4, 138],
      [79, 141.6],
      [100, 142.6],
      [121, 141.6],
      [141, 138],
    ],
    left: [
      [126, 138.6],
      [142, 139.6],
      [158, 137],
    ],
  },
  pin: hairpin(blossom, 0.92),
  pinOnTop: true,
  more: { ownCrest: true },
});
