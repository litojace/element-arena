import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { tied } from "../bow";
import { GREEN } from "../cloth";
import { SLEEVES, teaCostume } from "../costume";
import { ANKLE } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { puffs } from "../knots";
import { blossom, INK, PRINT } from "./blossom";

const { front, side, far } = ARM_POSES.lumoth;
/** Lumoth "Jasmine Tea": tea green under its pale wings, three jasmine stars by the feelers. */
export const LUMOTH = teaCostume({
  dye: GREEN.deep,
  ink: INK,
  fit: ANKLE,
  printed: hemPrint(PRINT),
  sleeves: SLEEVES.wide,
  arms: { front, near: side, far },
  bow: tied(puffs, { up: [100, 134], left: [130, 134], size: 0.66 }),
  pin: hairpin(blossom, 0.92, {
    down: [138, 64, 4],
    left: [116, 66, 4],
    up: [62, 64, -4],
  }),
  more: { ownCrest: true },
});
