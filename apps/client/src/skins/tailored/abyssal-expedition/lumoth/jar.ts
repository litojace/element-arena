import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { hungFromPaw } from "../../alma-mexicana/held";
import { softLight } from "../../neon-campus/props/soft-light";
import type { Kit } from "../../types";
import { INK, PAW, PLANKTON, ROPE } from "./cloth";

/** A jar of living plankton in a rope net, hung by its loop at (0, 0). */
const jar = (k: Kit) => {
  const loop = "M-7 10Q-6 0 0 -1Q6 0 7 10";
  const net =
    "M-11 13Q-4 19 -11 26M11 13Q4 19 11 26M-3.4 12Q4 19 -3.4 30M3.4 12Q-4 19 3.4 30";
  return (
    softLight(k, [0, 19, 25], PLANKTON) +
    line(loop, INK, 4.6) +
    line(loop, ROPE, 2.4) +
    k.form(
      "M-7 9H7Q12.4 11 12.4 17V25Q12.4 31 7 31H-7Q-12.4 31 -12.4 25V17Q-12.4 11 -7 9Z",
      k.radial(
        "jar",
        [0, 21, 15],
        [
          [0, "#fbffd8"],
          [0.5, PLANKTON],
          [1, "#4fcf9a"],
        ],
      ),
      flat("M-14 7H14V13.4Q0 16 -14 13.4Z", "#effff6", 0.55) +
        [
          [-5, 22, 2],
          [4.6, 18.6, 1.7],
          [1, 26, 1.6],
          [6.6, 25.4, 1.2],
          [-1.4, 17.4, 1.1],
        ]
          .map(([x, y, r]) => dot(x, y, r, r, "#ffffff"))
          .join("") +
        line(net, INK, 2.2, 0.55) +
        line(net, ROPE, 1.2) +
        line("M-9.4 24V17.6Q-9.4 14.6 -7 13.6", "#ffffff", 1.7, 0.9),
    ) +
    path(
      "M-7.6 5H7.6Q8.6 5 8.6 6.4V9Q8.6 10.4 7.6 10.4H-7.6Q-8.6 10.4 -8.6 9V6.4Q-8.6 5 -7.6 5Z",
      "#b77b45",
      ' stroke-width="1.9"',
    )
  );
};
const HANGS: Parameters<typeof hungFromPaw>[3] = {
  down: { at: [56.4, 142], wrist: [66, 130] },
  left: { at: [59.2, 142], wrist: [71, 131] },
  up: { at: [143.6, 142], wrist: [134, 130] },
} satisfies Record<
  RedesignView,
  { at: [number, number]; wrist: [number, number] }
>;
export const heldJar = hungFromPaw("plankton-jar", PAW, jar, HANGS);
