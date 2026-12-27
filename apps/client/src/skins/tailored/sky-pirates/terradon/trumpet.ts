import { flat, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { INK, OXBLOOD } from "./cloth";

/** A captain's speaking trumpet: its mouthpiece at (0, 0), its bell far up. */
export const trumpet = (k: Kit, long: number) => {
  const brass = k.linear(
      "brass",
      [-10, 0, 10, 0],
      [
        [0, GOLD.lit],
        [0.4, GOLD.mid],
        [1, GOLD.deep],
      ],
    ),
    bell = -long;
  return (
    k.form(
      `M-3.2 -4Q-3.8 ${bell * 0.5} -7.4 ${bell * 0.74}Q-10 ${bell * 0.92} -15 ${bell}Q0 ${bell + 6} 15 ${bell}Q10 ${bell * 0.92} 7.4 ${bell * 0.74}Q3.8 ${bell * 0.5} 3.2 -4Z`,
      brass,
      line(
        `M-1.4 -6Q-1.8 ${bell * 0.5} -4.6 ${bell * 0.8}`,
        "#ffffff",
        1.6,
        0.8,
      ) +
        line(
          `M-9 ${bell * 0.76}Q0 ${bell * 0.72} 9 ${bell * 0.76}`,
          GOLD.deep,
          1.6,
        ),
    ) +
    // Into the bell, dark at its throat.
    `<ellipse cx="0" cy="${bell}" rx="15" ry="5" fill="${GOLD.mid}"/>` +
    `<ellipse cx="0" cy="${bell - 0.2}" rx="11.4" ry="3.2" fill="${GOLD.deep}" stroke="none"/>` +
    flat(
      `M-5 ${bell + 0.6}Q0 ${bell + 2.6} 5 ${bell + 0.6}Q0 ${bell - 2} -5 ${bell + 0.6}Z`,
      INK,
      0.7,
    ) +
    // Wound with hide where it is held.
    line(`M0 -8V${bell * 0.42}`, INK, 10) +
    line(`M0 -8V${bell * 0.42}`, OXBLOOD.base, 6.8) +
    line(`M-2 -9V${bell * 0.42}`, OXBLOOD.light, 1.2, 0.8) +
    line("M-3.4 0Q0 1.8 3.4 0", INK, 6.6) +
    line("M-3.4 0Q0 1.8 3.4 0", GOLD.mid, 3.6)
  );
};
