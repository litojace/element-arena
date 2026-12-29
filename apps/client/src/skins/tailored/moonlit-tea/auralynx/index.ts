import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { tied } from "../bow";
import { INDIGO } from "../cloth";
import { SLEEVES, teaCostume } from "../costume";
import { ANKLE } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { longEnds } from "../knots";
import { blossom, INK, PRINT } from "./blossom";

const { front, side, far } = ARM_POSES.auralynx;
/** Auralynx "Lavender Tea": long slim sleeves, a bow with long ends, a bunch of lavender. */
export const AURALYNX = teaCostume({
  dye: INDIGO.mid,
  ink: INK,
  fit: ANKLE,
  printed: hemPrint(PRINT),
  sleeves: SLEEVES.long,
  arms: { front, near: side, far },
  endsOverTail: true,
  bow: tied(longEnds),
  pin: hairpin(blossom, 1, {
    down: [127, 68, 4],
    left: [104, 67, 2],
    up: [73, 68, -4],
  }),
  pinOnTop: true,
  more: { bareWrists: true, ownCrest: true },
});
