import { dot, flat, line } from "../../../../champion-redesign/kit";
import { softGlow } from "../../grand-prix/props/soft-glow";
import type { Kit } from "../../types";

const INK = "#2a140c";
/** An iron blowpipe standing on (0, 0), `long` tall, a bulb of molten glass gathered at its end. */
export const blowpipe = (k: Kit, long: number) => {
  const neck = -long + 13;
  return (
    line(`M0 0V${neck}`, INK, 7) +
    line(`M0 0V${neck}`, "#7d7f90", 4) +
    line(`M-1 -1V${neck}`, "#e0e2ee", 1.2, 0.9) +
    // The mouthpiece, and cork to hold it by.
    line("M0 1V-7", INK, 9) +
    line("M0 0V-6", "#d9a24a", 5.6) +
    softGlow(k, "bulb", "#ffb14a", [0, -long, 27], 1) +
    k.form(
      `M-3.4 ${neck + 1}Q-3.8 ${neck - 3} -7.6 ${neck - 6}Q-13.4 ${neck - 12} -11.6 ${neck - 20}Q-8.6 ${neck - 28} 0 ${neck - 28}Q8.6 ${neck - 28} 11.6 ${neck - 20}Q13.4 ${neck - 12} 7.6 ${neck - 6}Q3.8 ${neck - 3} 3.4 ${neck + 1}Z`,
      k.radial(
        "glass",
        [1.6, neck - 11, 17],
        [
          [0, "#fffbe0"],
          [0.38, "#ffdc6e"],
          [0.75, "#ff9a2e"],
          [1, "#e8571c"],
        ],
      ),
      flat(
        `M-8.4 ${neck - 13}Q-8.4 ${neck - 22} -2 ${neck - 24.4}Q-5.4 ${neck - 19} -5.4 ${neck - 12}Q-7 ${neck - 10.6} -8.4 ${neck - 13}Z`,
        "#ffffff",
        0.85,
      ),
    ) +
    dot(6.4, neck - 9.4, 1.4, 1.9, "#ffffff", 0.7)
  );
};
