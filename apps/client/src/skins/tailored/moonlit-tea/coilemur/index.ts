import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { tied } from "../bow";
import { INDIGO } from "../cloth";
import { SLEEVES, teaCostume } from "../costume";
import { ANKLE } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { butterfly } from "../knots";
import { blossom, INK, PRINT } from "./blossom";

const { front, left, side, far } = ARM_POSES.coilemur;
/** Coilemur "Honey Citrus Tea": honeycomb at the hem, orange blossom on a slice of orange. */
export const COILEMUR = teaCostume({
  dye: INDIGO.mid,
  ink: INK,
  fit: ANKLE,
  printed: hemPrint(PRINT),
  sleeves: SLEEVES.long,
  arms: { front, left, near: side, far },
  endsOverTail: true,
  bow: tied(butterfly),
  // By the other ear than its magnet.
  pin: hairpin(
    blossom,
    0.86,
    { down: [66, 67, -10], left: [93, 55.6, 0], up: [134, 67, 10] },
    true,
  ),
  more: { bareWrists: true },
});
