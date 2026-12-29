import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { tied } from "../bow";
import { INDIGO } from "../cloth";
import { SLEEVES, teaCostume } from "../costume";
import { ANKLE } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { butterfly } from "../knots";
import { blossom, INK, PRINT } from "./blossom";

const { front, side, far } = ARM_POSES.voltkit;
/** Voltkit "Yuzu Tea": sleeves short enough to run in, a yuzu in flower by the ear. */
export const VOLTKIT = teaCostume({
  dye: INDIGO.mid,
  ink: INK,
  fit: ANKLE,
  printed: hemPrint(PRINT, { size: 0.86 }),
  sleeves: SLEEVES.short,
  arms: { front, near: side, far },
  bow: tied(butterfly),
  pin: hairpin(blossom, 0.9, {
    down: [136, 64, 6],
    left: [115, 65, 4],
    up: [64, 64, -6],
  }),
  bareHead: true,
  endsOverTail: true,
});
