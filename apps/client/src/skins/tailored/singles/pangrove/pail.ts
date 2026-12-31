import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import { softGlow } from "../../grand-prix/props/soft-glow";
import type { Kit } from "../../types";

const INK = "#4a2c08";
/** A small wooden pail hung by its rope at (0, 0), one drop of sap over its lip. */
export const pail = (k: Kit) =>
  line("M-11 12Q-9 0 0 0Q9 0 11 12", INK, 5) +
  line("M-11 12Q-9 0 0 0Q9 0 11 12", "#d9b98a", 2.4) +
  k.form(
    "M-13 11H13L10.6 31Q0 34.6 -10.6 31Z",
    k.linear(
      "pail",
      [-13, 0, 13, 0],
      [
        [0, "#dca066"],
        [0.4, "#b8753c"],
        [1, "#7a4620"],
      ],
    ),
    line("M-6.6 12L-5.6 32M0 12V33M6.6 12L5.6 32", "#7a4620", 1.4, 0.85) +
      line(
        "M-12.6 17.4Q0 20.6 12.6 17.4M-11.2 27.4Q0 30.8 11.2 27.4",
        "#5e5a66",
        3,
      ) +
      line(
        "M-12 16.8Q0 20 12 16.8M-11 26.8Q0 30.2 11 26.8",
        "#c9c6d2",
        1.1,
        0.9,
      ),
  ) +
  dot(0, 11, 14, 4.6, INK) +
  dot(0, 10.8, 12.4, 3.4, "#e8b980") +
  dot(0, 11, 10.4, 2.5, "#ffb52e") +
  line("M-6 10.4Q-2 9.4 3 9.8", "#fff0b0", 1.1, 0.95) +
  softGlow(k, "sap", "#ffe07a", [-6, 16, 15], 1) +
  path(
    "M-9.4 11.6Q-9.6 16 -10.4 18.6Q-10.6 23 -6.6 23Q-2.6 22.8 -3 18.6Q-3.8 16 -3.6 12.4Z",
    k.linear(
      "sap",
      [-10, 12, -3, 23],
      [
        [0, "#ffe07a"],
        [1, "#f59a14"],
      ],
    ),
    ` stroke="${INK}" stroke-width="1.5"`,
  ) +
  flat("M-8.6 16.4Q-9.2 20 -7.6 21Q-7.4 18 -7.2 16.2Z", "#ffffff", 0.9);
