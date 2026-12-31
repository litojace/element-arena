import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import type { Kit } from "../../types";
import { BRONZE, INK } from "./cloth";

/** A round brass storm lantern, hung by its ring at (0, 0). */
export const handLantern = (k: Kit) => {
  const brass = (name: string) =>
    k.linear(
      name,
      [-10, 0, 10, 0],
      [
        [0, BRONZE.base],
        [0.3, BRONZE.light],
        [0.6, BRONZE.base],
        [1, BRONZE.deep],
      ],
    );
  const bail = "M-8.6 13Q-9 0 0 0Q9 0 8.6 13";
  return group(
    line(bail, INK, 4.4) +
      line(bail, BRONZE.base, 2.2) +
      softGlow(
        k,
        { at: [0, 20], r: 25, color: "#ffd94e" },
        k.form(
          "M-7 12H7Q13 20 7 28H-7Q-13 20 -7 12Z",
          k.radial(
            "glass",
            [0, 21, 12],
            [
              [0, "#ffffff"],
              [0.45, "#fff6b4"],
              [1, "#ffc83e"],
            ],
          ),
          flat(
            "M0 14.6Q5.4 20 3 24.6Q0 27.6 -3 24.6Q-5 20 0 14.6Z",
            "#ffffff",
          ) + line("M-7.6 16Q-9.6 20 -7.8 24", "#ffffff", 1.6, 0.95),
        ) +
          line("M-9.6 20Q0 23 9.6 20", INK, 2.4) +
          line("M-9.6 20Q0 23 9.6 20", BRONZE.base, 1.1),
      ) +
      k.form("M-4 6.4H4L9.4 13H-9.4Z", brass("lid"), "") +
      k.form("M-8.6 27H8.6L6.6 32H-6.6Z", brass("foot"), "") +
      dot(0, 6, 2.6, 2.4, INK) +
      dot(0, 5.8, 1.5, 1.4, BRONZE.light),
    "translate(0 3)",
  );
};
