import { group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { stickInPaw, type HeldStick } from "../../alma-mexicana/held";
import type { Kit } from "../../types";
import { GOLD, PAW, WOOD } from "./cloth";
import { softLight } from "../props/soft-light";

/** The council's gavel: a turned handle, a head with a gold band round it. */
const gavel = (k: Kit, long: number) => {
  const turned = (name: string, y0: number, y1: number) =>
    k.linear(
      name,
      [0, y0, 0, y1],
      [
        [0, WOOD.lit],
        [0.45, WOOD.mid],
        [1, WOOD.deep],
      ],
    );
  const head = k.form(
    "M-15.6 -7.4Q-17.4 0 -15.6 7.4Q-13 8.8 -10.4 7.4L-9 6.2H9L10.4 7.4Q13 8.8 15.6 7.4Q17.4 0 15.6 -7.4Q13 -8.8 10.4 -7.4L9 -6.2H-9L-10.4 -7.4Q-13 -8.8 -15.6 -7.4Z",
    turned("head", -8, 8),
    path("M-4 -10H4V10H-4Z", GOLD.mid) +
      line("M-4 -10V10M4 -10V10", GOLD.deep, 1.3) +
      line("M-2.6 -4H2.6", GOLD.lit, 2) +
      line("M-9.6 -9V9M9.6 -9V9", WOOD.deep, 1.3) +
      line(
        "M-15 -4.6H-11.4M-8 -3.6H-5.4M6 -3.6H8.4M11.4 -4.6H14.6",
        "#ffd9a8",
        1.5,
        0.9,
      ),
  );
  return (
    k.form(
      `M-2.6 0Q-4 -5 -3 -10L-2.2 ${-long}H2.2L3 -10Q4 -5 2.6 0Q0 2 -2.6 0Z`,
      k.linear(
        "haft",
        [-3, 0, 3, 0],
        [
          [0, WOOD.lit],
          [0.5, WOOD.mid],
          [1, WOOD.deep],
        ],
      ),
      line("M-4 -9H4", GOLD.mid, 1.8),
    ) +
    group(softLight(k, [0, 0, 20], GOLD.lit) + head, `translate(0 ${-long})`)
  );
};
const HELD: Record<RedesignView, HeldStick> = {
  down: {
    foot: [63.5, 163],
    top: [49.5, 120],
    at: [59.1, 146],
    wrist: [68.5, 135],
  },
  left: {
    foot: [65.9, 161.2],
    top: [49.9, 119.2],
    at: [61.4, 143.7],
    wrist: [70.8, 135],
  },
  up: {
    foot: [136.5, 163],
    top: [150.5, 120],
    at: [140.9, 146],
    wrist: [131.5, 135],
  },
};
export const heldGavel = stickInPaw("gavel", PAW, gavel, HELD);
