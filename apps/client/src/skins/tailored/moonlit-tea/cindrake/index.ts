import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { tied } from "../bow";
import { INDIGO } from "../cloth";
import { SLEEVES, teaCostume } from "../costume";
import { ANKLE } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { arrow } from "../knots";
import { blossom, INK, PRINT } from "./blossom";

const { front, left, side, far } = ARM_POSES.cindrake;
/** Cindrake "Hibiscus Tea": deep indigo, a flat bow set aslant, a hibiscus by one horn. */
export const CINDRAKE = teaCostume({
  dye: INDIGO.deep,
  ink: INK,
  fit: ANKLE,
  printed: hemPrint(PRINT),
  sleeves: SLEEVES.wide,
  arms: { front, left, near: side, far },
  bow: tied(arrow, { up: [101, 138], size: 0.8 }),
  pin: hairpin(blossom, 0.84, {
    down: [139, 72, 14],
    left: [90, 65, -6],
    up: [61, 72, -14],
  }),
  more: {
    bareWrists: true,
    overTail: { hem: [166, 171.4], from: 157, rides: 4 },
  },
});
