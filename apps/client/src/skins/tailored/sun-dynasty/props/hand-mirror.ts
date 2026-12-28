import { dot, flat, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { GOLD, LAPIS } from "../metal";

/**
 * A hand mirror: a disk of polished metal, a little wider than it is tall, on
 * a handle shaped like a papyrus stalk with its head spread under the disk.
 */
export const handMirror = (
  k: Kit,
  /** Where the disk stands on the handle; how much of it is turned away. */
  {
    at: [x, y],
    turn = 0,
    across = 1,
  }: { at: Pt; turn?: number; across?: number },
) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${across} 1)">${
    k.form(
      "M-3 2H3L3.4 10Q3.4 12.6 0 12.6Q-3.4 12.6 -3.4 10Z",
      k.linear(
        "mirrorgrip",
        [-3, 0, 3.4, 0],
        [
          [0, "#7da2ff"],
          [0.45, LAPIS],
          [1, "#101f5c"],
        ],
      ),
      line("M-4 8.4H4M-4 6.4H4", GOLD.base, 1.8),
    ) +
    k.form(
      "M-14.4 -12.4Q-14.4 -24.6 0 -24.6Q14.4 -24.6 14.4 -12.4Q14.4 -0.4 0 -0.4Q-14.4 -0.4 -14.4 -12.4Z",
      k.linear(
        "mirrorface",
        [-11, -23, 11, -2],
        [
          [0, "#fffbe2"],
          [0.4, "#ffd96a"],
          [1, "#c9801c"],
        ],
      ),
      dot(0, -12.5, 11.4, 9.2, "#fff6cf", 0.55) +
        flat("M-9.6 -9L2 -22H7L-7.4 -5.4Z", "#ffffff", 0.75) +
        flat("M-3 -4L9.4 -18.4L11.4 -15.6L0.4 -3.2Z", "#ffffff", 0.5),
    ) +
    k.form(
      "M-3 4Q-3.4 0.6 -8.6 -2.6Q0 -5.4 8.6 -2.6Q3.4 0.6 3 4Z",
      GOLD.base,
      line("M-6.4 -2.4Q0 -4.2 6.4 -2.4", GOLD.lit, 1.2) +
        line(
          "M0 -3V3.4M-3 -2.6Q-1.4 0 -1.2 3M3 -2.6Q1.4 0 1.2 3",
          GOLD.deep,
          0.9,
        ),
    )
  }</g>`;
