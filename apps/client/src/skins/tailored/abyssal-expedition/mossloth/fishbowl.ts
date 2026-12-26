import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import { softLight } from "../../neon-campus/props/soft-light";
import { onPalm } from "../../stars-stripes/props/on-palm";
import type { Kit } from "../../types";
import { FISH, INK, PAW } from "./cloth";

/** A round bowl standing on (0, 0), one tiny fish alight in it. */
const fishbowl = (k: Kit) => {
  const glass = k.linear(
    "glass",
    [-12, -24, 12, 0],
    [
      [0, "#f4ffff"],
      [0.5, "#d3f1f5"],
      [1, "#9fd2de"],
    ],
  );
  return (
    k.form(
      "M-7.6 -24.6Q-14.6 -20 -14.6 -12Q-14.6 -4 -8 0H8Q14.6 -4 14.6 -12Q14.6 -20 7.6 -24.6Z",
      glass,
      flat("M-16 -16.6Q-8 -18.6 0 -16.6Q8 -14.6 16 -16.6V2H-16Z", "#2b86ad") +
        softLight(k, [0, -9.6, 15], "#c9fff6") +
        // Sand, and a sprig of coral.
        flat("M-14 -2.6Q-4 -5.6 4 -3.4Q10 -2 14 -4V2H-14Z", "#f3d49a") +
        line("M9 -3V-9M9 -6L12 -9.4M9 -5L6.6 -8", "#ff7f7a", 1.9) +
        line("M-15 -16.6Q-8 -18.6 0 -16.6Q8 -14.6 15 -16.6", "#d8fbff", 1.4),
    ) +
    path("M4.4 -9.6L9 -13V-6.4Z", FISH, ` stroke="${INK}" stroke-width="1.3"`) +
    path(
      "M-6 -9.6Q-3 -14 1.6 -13Q5.4 -12 5.6 -9.6Q5.4 -7 1.6 -6.2Q-3 -5.4 -6 -9.6Z",
      "#d9fff8",
      ` stroke="${INK}" stroke-width="1.3"`,
    ) +
    dot(-2.4, -10.2, 1, 1.2, INK) +
    line("M-7.8 -24.8Q0 -22.6 7.8 -24.8", INK, 4.8) +
    line("M-7.8 -24.8Q0 -22.6 7.8 -24.8", "#e6fbff", 2.4) +
    line("M-11.4 -15Q-11.4 -19 -8 -21.4", "#ffffff", 2, 0.95)
  );
};
export const heldBowl = onPalm(
  "fishbowl",
  { fur: PAW.fur, size: 1.12 },
  fishbowl,
  {
    down: { palm: [44, 156], wrist: [65, 137] },
    left: { palm: [49, 156], wrist: [69, 137] },
  },
);
