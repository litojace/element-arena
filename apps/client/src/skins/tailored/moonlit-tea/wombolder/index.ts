import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { tied } from "../bow";
import { GREEN } from "../cloth";
import { SLEEVES, teaCostume } from "../costume";
import { BROAD } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { puffs } from "../knots";
import { blossom, INK, PRINT } from "./blossom";

const { front, side, far } = ARM_POSES.wombolder;
/** Wombolder "Roasted Chestnut Tea": the obi goes round its boulder too. */
export const WOMBOLDER = teaCostume({
  dye: GREEN.pale,
  ink: INK,
  fit: BROAD,
  printed: hemPrint(PRINT),
  sleeves: SLEEVES.short,
  arms: { front, near: side, far },
  bow: tied(puffs, { up: [100, 148.6], left: [171, 146], size: 0.84 }),
  overBack: {
    up: [
      [52.6, 143],
      [76, 147.4],
      [100, 148.6],
      [124, 147.4],
      [147.4, 143],
    ],
    left: [
      [126, 140],
      [148, 148],
      [171, 145],
    ],
  },
  pin: hairpin(blossom, 0.84, {
    down: [138, 71, 16],
    left: [118, 71, 10],
    up: [62, 71, -16],
  }),
  more: { ownCrest: true },
});
