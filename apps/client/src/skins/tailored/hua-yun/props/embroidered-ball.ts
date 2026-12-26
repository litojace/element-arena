import { dot, group, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * The silk ball (xiuqiu) that leads the lion: red and gold panels, a flower
 * where they meet, two ribbons falling from it. It rests on `at`.
 */
export const embroideredBall = (
  k: Kit,
  [x, y]: Pt,
  { ink, r = 11 }: { ink: string; r?: number },
) => {
  const ribbon = (d: string, color: string) =>
    line(d, ink, 5.6) + line(d, color, 3.2);
  return group(
    ribbon("M-6 -3Q-13 4 -10.6 14", "#e5342c") +
      ribbon("M-3 -1Q-7 8 -4.4 18", "#f4b52c") +
      group(
        k.form(
          "M-11 0A11 11 0 1 0 11 0A11 11 0 1 0 -11 0Z",
          k.radial(
            "ball",
            [-4, -5, 17],
            [
              [0, "#ff9a78"],
              [0.45, "#e2302b"],
              [1, "#7e1018"],
            ],
          ),
          line(
            "M0 -11Q-8 0 0 11M0 -11Q8 0 0 11M-11 0Q0 -7 11 0",
            "#f7c33e",
            2.6,
          ) +
            line("M-11 0Q0 7 11 0", "#f7c33e", 1.6) +
            [0, 72, 144, 216, 288]
              .map((a) =>
                group(dot(0, -3.6, 2.4, 2.8, "#fff1d0"), `rotate(${a})`),
              )
              .join("") +
            dot(0, 0, 2, 2, "#3fae86"),
        ),
        `translate(0 ${-r + 1}) scale(${(r / 11).toFixed(2)})`,
      ),
    `translate(${x} ${y})`,
  );
};
