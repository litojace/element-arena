import { flat, group, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A papyrus roll, its loose end hanging open: plain ruled lines in black, the
 * first in red. Nothing on it can be read.
 */
export const papyrusRoll = (
  k: Kit,
  { at: [x, y], turn = 0, size = 1 }: { at: Pt; turn?: number; size?: number },
) =>
  group(
    k.form(
      "M-11 0H11L12 22Q8 24.6 4 22.6Q0 20.8 -4 22.8Q-8 24.6 -11.6 22Z",
      k.linear(
        "sheet",
        [-10, 0, 10, 22],
        [
          [0, "#fff3cf"],
          [0.6, "#f3dca2"],
          [1, "#c79f5c"],
        ],
      ),
      flat("M-12 0H12V5.6H-12Z", "#8a6430", 0.4) +
        line("M-7.6 8.6H7.6", "#d2402a", 1.7) +
        line("M-7.8 12.6H7.8M-8 16.4H3.6", "#4a3320", 1.4),
    ) +
      k.form(
        "M-14 -5.4Q-16 0 -14 5.4H14Q16 0 14 -5.4Z",
        k.linear(
          "roll",
          [0, -5.4, 0, 5.4],
          [
            [0, "#fff6da"],
            [0.5, "#ecd193"],
            [1, "#a87b3c"],
          ],
        ),
        line("M-12 -2.4H12M-12 1.8H12", "#b98e4e", 0.9, 0.6) +
          line("M-10 -6Q-11.4 0 -10 6M10 -6Q11.4 0 10 6", "#fffbe8", 1.2, 0.8),
      ),
    `translate(${x} ${y}) rotate(${turn}) scale(${size})`,
  );
