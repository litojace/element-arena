import { dot, line } from "../../../../champion-redesign/kit";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import type { Kit } from "../../types";
import { BRASS, INK } from "./cloth";

/** Where its middle is, below the paw that holds it by its bow at (0, 0). */
const Y = 21;
/** Four short marks at the quarters; no numerals. */
const MARKS = `M0 ${Y - 8.4}V${Y - 6.4}M0 ${Y + 8.4}V${Y + 6.4}M-8.4 ${Y}H-6.4M8.4 ${Y}H6.4`,
  HANDS = `M0 ${Y}V${Y - 5.6}M0 ${Y}L4 ${Y + 2.4}`;
/** A big brass pocket watch hung by its bow, its face alight. */
export const pocketWatch = (k: Kit) => {
  const bow = "M-4.6 6.4Q-6 -0.6 0 -0.6Q6 -0.6 4.6 6.4";
  return (
    line(bow, INK, 5) +
    line(bow, BRASS.base, 2.6) +
    line("M0 5V9", INK, 8) +
    line("M0 5V9", BRASS.light, 5) +
    softGlow(
      k,
      { at: [0, Y], r: 23, color: "#fff2b0" },
      dot(0, Y, 14.4, 14.4, INK) +
        dot(
          0,
          Y,
          12.7,
          12.7,
          k.linear(
            "case",
            [-10, Y - 10, 10, Y + 10],
            [
              [0, BRASS.light],
              [0.5, BRASS.base],
              [1, BRASS.deep],
            ],
          ),
        ) +
        dot(0, Y, 10.4, 10.4, INK) +
        dot(0, Y, 9.3, 9.3, "#fffbe6") +
        line(MARKS, "#8a5a2a", 1.4) +
        line(HANDS, INK, 1.9) +
        dot(0, Y, 1.5, 1.5, INK),
    )
  );
};
