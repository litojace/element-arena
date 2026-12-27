import { dot, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { hungFromPaw } from "../../alma-mexicana/held";
import { softLight } from "../../neon-campus/props/soft-light";
import type { Kit } from "../../types";
import { BRASS } from "../props/metal";
import { INK, NEOPRENE, PAW, SPARK, YELLOW } from "./cloth";

/** The sea cable it lays, coiled in its paw, the live plug hanging free. */
const LOOPS = [
  "M0 -1Q-15 3 -14 17Q-12 31 1 31Q14 30 14 16Q13 3 0 -1Z",
  "M0 -1Q-10 5 -9.4 17Q-8 27 1 27Q9.6 26 9.4 16Q9 5 0 -1Z",
];
const TAIL = "M2 0Q-8 4 -11 14Q-13 21 -15 25";
const cable = (d: string) =>
  line(d, INK, 6.4) +
  line(d, YELLOW.base, 3.8) +
  `<path d="${d}" fill="none" stroke="${NEOPRENE.base}" stroke-width="3.8" stroke-dasharray="2.4 7"/>` +
  line(d, YELLOW.light, 0.9, 0.8);
const coil = (k: Kit) =>
  LOOPS.map(cable).join("") +
  cable(TAIL) +
  `<g transform="translate(-15 25) rotate(12)">${
    softLight(k, [0, 11, 15], SPARK) +
    path("M-4 -2H4V3H-4Z", NEOPRENE.base, ' stroke-width="1.8"') +
    path(
      "M-5.4 3H5.4V9Q5.4 11 3.4 11H-3.4Q-5.4 11 -5.4 9Z",
      BRASS.base,
      ' stroke-width="1.8"',
    ) +
    line("M-3.4 5V8.4", BRASS.light, 1.4) +
    dot(0, 13.4, 3.6, 3.4, INK) +
    dot(0, 13.4, 2.5, 2.3, "#fffbe0")
  }</g>`;
const HANGS = {
  down: { at: [54, 142], wrist: [66, 130] },
  left: { at: [57, 142], wrist: [71, 131] },
  up: { at: [146, 142], wrist: [134, 130] },
} satisfies Record<
  RedesignView,
  { at: [number, number]; wrist: [number, number] }
>;
export const heldCable = hungFromPaw("sea-cable", PAW, coil, HANGS);
