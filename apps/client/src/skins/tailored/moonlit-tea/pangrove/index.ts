import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { tied } from "../bow";
import { GREEN } from "../cloth";
import { SLEEVES, teaCostume } from "../costume";
import { ANKLE } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { butterfly } from "../knots";
import { blossom, INK, PRINT } from "./blossom";

const { front, side, far } = ARM_POSES.pangrove;
/** Pangrove "Bamboo Tea": bamboo leaves at the hem, a pin cut from the cane. */
export const PANGROVE = teaCostume({
  dye: GREEN.deep,
  ink: INK,
  fit: ANKLE,
  printed: hemPrint(PRINT),
  sleeves: SLEEVES.wide,
  arms: { front, near: side, far },
  bow: tied(butterfly, { up: [101, 136], left: [130, 137], size: 0.94 }),
  overBack: "scales",
  pin: hairpin(blossom, 0.9),
  pinOnTop: true,
  more: { ownCrest: true },
});
