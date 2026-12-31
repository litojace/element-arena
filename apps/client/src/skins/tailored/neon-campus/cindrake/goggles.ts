import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { browBand } from "../props/brow-band";
import { INK, STEEL, STRAP } from "./cloth";

/** The goggles' elastic, round the head under the horns. */
export const strap = (k: Kit, dir: RedesignView) =>
  browBand(k, dir, {
    head: "cindrake",
    brow: 72,
    nape: 78,
    tall: 6.4,
    thick: 1,
    cloth: STRAP,
  });
/** Lab goggles pushed up on the brow: one wide clear pane in a soft frame. */
const pane = (k: Kit) =>
  k.form(
    "M-23 -4Q-22 -9.6 -13 -10Q0 -11.4 13 -10Q22 -9.6 23 -4Q23.6 6 15 8.4Q6 9.4 3.4 5.6Q0 3 -3.4 5.6Q-6 9.4 -15 8.4Q-23.6 6 -23 -4Z",
    k.linear(
      "frame",
      [0, -10, 0, 9],
      [
        [0, "#ffffff"],
        [0.5, STEEL],
        [1, "#8fa6b6"],
      ],
    ),
    flat(
      "M-19.6 -3Q-19 -6.4 -12 -6.8Q0 -8 12 -6.8Q19 -6.4 19.6 -3Q20 3.4 14 5.2Q8 6 5.6 2.8Q0 -1.6 -5.6 2.8Q-8 6 -14 5.2Q-20 3.4 -19.6 -3Z",
      k.linear(
        "clear",
        [0, -8, 0, 6],
        [
          [0, "#7fe0ea"],
          [1, "#dcfbf6"],
        ],
      ),
    ) +
      line(
        "M-14.6 1.6L-9.4 -4.6M-10.6 3L-6.4 -2.4M9 -1.4L12 -4.8",
        "#ffffff",
        1.8,
        0.9,
      ),
  ) +
  [-23.4, 23.4]
    .map((x) => dot(x, -1, 2.6, 3.6, INK) + dot(x, -1, 1.4, 2.3, STEEL))
    .join("");
export const goggles = (k: Kit, dir: RedesignView) =>
  dir === "up"
    ? ""
    : group(
        pane(k),
        dir === "left"
          ? "translate(80 67) rotate(-4) scale(.56 .94)"
          : "translate(100 66)",
      );
