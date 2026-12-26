import { dot, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { stickInPaw, type HeldStick } from "../../alma-mexicana/held";
import { clothFill } from "../../fabric";
import { softLight } from "../../neon-campus/props/soft-light";
import type { Kit } from "../../types";
import { COPPER, STEEL } from "../props/metal";
import { ARC, INK, PAW, YELLOW } from "./cloth";

/** The welding torch: a yellow grip, a copper nozzle, the arc lit at its tip. */
const torch = (k: Kit, long: number) =>
  softLight(k, [0, -long - 6, 19], ARC) +
  k.form(
    `M-3.6 0Q-4.6 -10 -3.6 ${-long + 15}H3.6Q4.6 -10 3.6 0Q0 2.4 -3.6 0Z`,
    clothFill(k, "grip", YELLOW, [-4, 0, 4, 0]),
    line("M-5 -3H5M-5 -6.4H5", YELLOW.deep, 1.4),
  ) +
  k.form(
    `M-5.6 ${-long + 16}H5.6V${-long + 9}H-5.6Z`,
    clothFill(k, "nut", STEEL, [-5, 0, 5, 0]),
    line(
      `M-1.8 ${-long + 16}V${-long + 9}M1.8 ${-long + 16}V${-long + 9}`,
      STEEL.deep,
      1.1,
    ),
  ) +
  k.form(
    `M-4.4 ${-long + 9}L-2.4 ${-long}H2.4L4.4 ${-long + 9}Z`,
    clothFill(k, "nozzle", COPPER, [-4, 0, 4, 0]),
    "",
  ) +
  path(
    `M-3.4 ${-long - 1}Q-5.6 ${-long - 7} 0 ${-long - 14}Q5.6 ${-long - 7} 3.4 ${-long - 1}Q0 ${-long + 1.4} -3.4 ${-long - 1}Z`,
    ARC,
    ` stroke="${INK}" stroke-width="1.7"`,
  ) +
  dot(0, -long - 4, 1.9, 3.6, "#ffffff");
const HELD: Record<RedesignView, HeldStick> = {
  down: { foot: [58, 166], top: [43, 128], at: [54, 154], wrist: [62, 143] },
  left: { foot: [62, 166], top: [46, 128], at: [57.6, 154], wrist: [69, 142] },
  up: { foot: [142, 166], top: [157, 128], at: [146, 154], wrist: [138, 143] },
};
export const heldTorch = stickInPaw("welding-torch", PAW, torch, HELD);
