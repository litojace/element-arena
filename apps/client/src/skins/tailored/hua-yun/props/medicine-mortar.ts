import {
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * The mortar the moon's rabbit pounds medicine in, its pestle standing in it.
 * Drawn from the middle of its foot up.
 */
export const medicineMortar = (
  k: Kit,
  [x, y]: Pt,
  { ink, way = 1 }: { ink: string; way?: 1 | -1 },
) =>
  group(
    // The pestle, thick at both ends, leaned on the rim.
    group(
      k.form(
        "M-3.6 2V-15Q-1.8 -17 -1.9 -21Q-3.9 -24 -3.6 -28.6Q0 -32.4 3.6 -28.6Q3.9 -24 1.9 -21Q1.8 -17 3.6 -15V2Z",
        k.linear(
          "pestle",
          [-4, 0, 4, 0],
          [
            [0, "#fff4c8"],
            [0.5, "#edb63c"],
            [1, "#99601a"],
          ],
        ),
        line("M-2 -21H2", "#c23222", 2.4),
      ),
      "translate(3 -8) rotate(16)",
    ) +
      k.form(
        "M-10.4 -14.6Q-9.6 -4.6 -4.6 -3.4L-6.6 0.6Q0 2.8 6.6 0.6L4.6 -3.4Q9.6 -4.6 10.4 -14.6Q0 -10.4 -10.4 -14.6Z",
        k.linear(
          "mortar",
          [-10, -12, 10, 0],
          [
            [0, "#ffffff"],
            [0.5, "#d6ece2"],
            [1, "#6fa392"],
          ],
        ),
        line("M-9.4 -9.4Q0 -5 9.4 -9.4", "#c23222", 1.8) +
          flat(
            "M-8 -11.4Q-7.4 -6.4 -4.6 -5Q-5.6 -8 -5.6 -10.8Z",
            "#ffffff",
            0.8,
          ),
      ) +
      path(
        "M-10.6 -14.8Q0 -18.4 10.6 -14.8Q0 -10.2 -10.6 -14.8Z",
        "none",
        ` stroke="${ink}" stroke-width="1.7"`,
      ) +
      line("M-9 -14.2Q0 -11 9 -14.2", "#ffffff", 1.2, 0.9),
    `translate(${x} ${y}) scale(${way} 1)`,
  );
