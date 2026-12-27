import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { tied } from "../bow";
import { GREEN } from "../cloth";
import { SLEEVES, teaCostume } from "../costume";
import { BROAD } from "../fits";
import { hairpin, TEMPLE } from "../hairpin";
import { hemPrint } from "../hem-print";
import { arrow } from "../knots";
import { blossom, INK, PRINT } from "./blossom";

const { front, side, far } = ARM_POSES.terradon;
/** Terradon "Matcha Tea": the green of whisked tea, its bow tied over the shell. */
export const TERRADON = teaCostume({
  dye: GREEN.matcha,
  ink: INK,
  fit: BROAD,
  printed: hemPrint(PRINT),
  sleeves: SLEEVES.short,
  arms: { front, near: side, far },
  bow: tied(arrow, { up: [100, 137], left: [165, 136], size: 0.76 }),
  overBack: {
    up: [
      [55.8, 131],
      [78, 135.6],
      [100, 137],
      [122, 135.6],
      [144.2, 131],
    ],
    left: [
      [126, 138.6],
      [146, 139.4],
      [165, 134],
    ],
  },
  pin: hairpin(blossom, 0.92, { ...TEMPLE, left: [117, 69, 14] }),
  more: { ownCrest: true },
});
