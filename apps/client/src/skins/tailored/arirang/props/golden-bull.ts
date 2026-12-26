import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A little golden bull on a red cord: a champion wrestler of the ring wins a
 * bull. It walks to the left; its cord's loop is at (0, 0).
 */
const BODY =
  "M-9 11.6Q-9.6 8.2 -6.4 7.4Q-4 6.6 -2 7.4Q3 5.8 8 7.4Q10.6 8.6 10.4 12.4L10.2 19.6H6.8L6.4 15.8Q2.6 17.2 -0.6 15.8L-1 19.6H-4.4L-4.8 15.4Q-6.4 15.8 -8.2 14.6Q-9.4 13.6 -9 11.6Z";
export const goldenBull = (
  k: Kit,
  { ink, size = 1 }: { ink: string; size?: number },
) =>
  line("M0 -1V6.4", ink, 3) +
  line("M0 -1V6.4", "#e0413a", 1.5) +
  group(
    line("M-7.4 7.6Q-10.8 6.6 -10.6 3.4", ink, 3.2) +
      line("M-4 7Q-1.8 5.6 -2.6 2.8", ink, 3.2) +
      line("M-7.4 7.6Q-10.8 6.6 -10.6 3.4", "#fff0b8", 1.5) +
      line("M-4 7Q-1.8 5.6 -2.6 2.8", "#fff0b8", 1.5) +
      k.form(
        BODY,
        k.linear(
          "bull",
          [-6, 6, 5, 19],
          [
            [0, "#fff4b8"],
            [0.4, "#f4c242"],
            [1, "#a86a14"],
          ],
        ),
        flat(
          "M-1 15.8Q3 17.2 6.4 15.8L6.8 19.6H10.2V13Q6 15.6 -0.6 13.6Z",
          "#8f5410",
          0.4,
        ) + line("M-2.4 8.6Q3 7 7.6 8.6", "#fffbe0", 1.1, 0.9),
        { kind: "seam" },
      ) +
      dot(-6.4, 10.6, 0.9, 1, ink),
    `scale(${size})`,
  );
