import { dot, group, line } from "../../../../champion-redesign/kit";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { haft, type Held } from "../../vestment/held";
import { beads, goldwork, tile } from "../../vestment/porcelain";
import { pine } from "./landscape";
import { INK, WARE } from "./ware";

/**
 * What it carries: the First Pine, kept alive through the breaking, in a bowl
 * on its walking staff, with the morning sun behind it.
 */
const sun = (k: Kit) =>
  dot(0, 0, 16, 16, "#ffe07a", 0.3) +
  dot(
    0,
    0,
    11.6,
    11.6,
    k.radial(
      "sun",
      [-3, -3, 15],
      [
        [0, "#fffbe0"],
        [0.5, "#ffdf73"],
        [1, "#f0a336"],
      ],
    ),
  );
const bowl = (k: Kit) =>
  tile(k, "bowl", "M-13 -7H13Q12 5 4 7H-4Q-12 5 -13 -7Z", WARE, {
    span: [-11, -6, 11, 7],
    rim: 1.2,
    inner: line("M-9 1q3 -4 6 0t6 0t6 0", WARE.glaze, 2),
  }) + goldwork(k, "lip", "M-15 -9.6H15V-5.4H-15Z", [-14, -10, 14, -5]);
const SIZE = [0.92, 1.02, 1.12] as const;
const HELD = {
  down: { at: [62, 149.5], lean: -50, size: 1 },
  up: { at: [138, 149.5], lean: 50, size: 1 },
  // Low before it, so the crown stays clear of the chin at any sway.
  left: { at: [69.4, 153.6], lean: -100, size: 0.8 },
} as const;
export const firstPine = ({ dir, stage }: TailorView): Held => {
  const { at, lean, size } = HELD[dir];
  return {
    at,
    lean,
    draw: (k) =>
      haft({ ink: INK, ware: WARE, above: 30 }) +
      beads([[0, -19]], 3) +
      group(
        livingLight(group(sun(k), "translate(2 -30)"), "#ffe07a") +
          group(pine(k, "first"), "translate(0 -9) scale(1.05)") +
          bowl(k),
        `translate(0 -32) rotate(${-lean}) scale(${+(SIZE[stage - 1] * size).toFixed(3)})`,
      ),
  };
};
