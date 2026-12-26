import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { tied } from "../bow";
import { INDIGO } from "../cloth";
import { SLEEVES, teaCostume } from "../costume";
import { ANKLE } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { puffs } from "../knots";
import { comb, INK, PRINT } from "./comb";

const { front, side, far } = ARM_POSES.tidefin;
/** Tidefin "Seafoam Tea": the palest indigo, a soft puffed bow, a half-moon comb. */
export const TIDEFIN = teaCostume({
  dye: INDIGO.pale,
  ink: INK,
  fit: ANKLE,
  printed: hemPrint(PRINT),
  sleeves: SLEEVES.wide,
  arms: { front, near: side, far },
  bow: tied(puffs),
  pin: hairpin(comb, 0.8, {
    down: [127, 71, 32],
    left: [113, 69, 18],
    up: [73, 71, -32],
  }),
  bareHead: true,
  more: { heldOff: true },
});
