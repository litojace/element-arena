import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/** Tết's red envelope (bao lì xì), a coin of gold on its flap. */
export const luckyEnvelope = (
  k: Kit,
  { at, size, turn = 0 }: { at: Pt; size: number; turn?: number },
) =>
  group(
    k.form(
      "M-9 -13Q-9 -14 -8 -14H8Q9 -14 9 -13V13Q9 14 8 14H-8Q-9 14 -9 13Z",
      k.linear(
        "lixi",
        [-9, -14, 9, 14],
        [
          [0, "#ff5a44"],
          [0.5, "#e0202c"],
          [1, "#9c0f20"],
        ],
      ),
      line("M-6.6 -11.6H6.6V11.6H-6.6Z", "#ffd05a", 1.1, 0.9) +
        flat("M-9 -14H9V-6.6Q0 -1 -9 -6.6Z", "#9c0f20", 0.4),
    ) +
      line("M-8.6 -6.8Q0 -1.2 8.6 -6.8", "#ffd05a", 1.4) +
      dot(0, 1.4, 5, 5, "#a86a14") +
      dot(0, 1.4, 4, 4, "#ffd75e") +
      path(
        "M-1.5 -.1H1.5V2.9H-1.5Z",
        "#c4202a",
        ' stroke="#a86a14" stroke-width=".8"',
      ),
    `translate(${at.join(" ")}) rotate(${turn}) scale(${size})`,
  );
