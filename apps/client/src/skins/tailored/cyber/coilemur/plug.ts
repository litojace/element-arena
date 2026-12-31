import { flat, line, path } from "../../../../champion-redesign/kit";
import { plate } from "../../armor/steel";
import type { Kit } from "../../types";
import { CHROME, INK, RUBBER } from "../props/paint";
import { YELLOW } from "./cloth";

/** A plug as big as its paw, its cable looped under the fist; it stands on (0, 0). */
export const bigPlug = (k: Kit, long: number) => {
  const neck = -long * 0.5,
    face = -long * 0.86,
    cable = "M0 -4Q1 8 9 7Q17 5 14 -3Q11 -9 5 -5";
  return (
    line(cable, INK, 6.4) +
    line(cable, RUBBER.light, 3.4) +
    line(`M0 0V${neck + 4}`, INK, 8.4) +
    line(`M0 0V${neck + 4}`, RUBBER.base, 5.4) +
    path(
      `M-7 ${face + 2}V${-long - 5}H-3V${face + 2}ZM3 ${face + 2}V${-long - 5}H7V${face + 2}Z`,
      CHROME.base,
      ' stroke-width="1.8"',
    ) +
    flat(
      `M-6 ${face}V${-long - 4}H-5V${face}ZM4 ${face}V${-long - 4}H5V${face}Z`,
      "#ffffff",
      0.9,
    ) +
    plate(
      k,
      "plug",
      `M-4.6 ${neck + 6}Q-6 ${neck} -11.6 ${neck - 3}V${face}Q0 ${face - 2.6} 11.6 ${face}V${neck - 3}Q6 ${neck} 4.6 ${neck + 6}Q0 ${neck + 8} -4.6 ${neck + 6}Z`,
      YELLOW,
      {
        span: [-11, face, 11, neck],
        rim: 1.3,
        inner: line(
          `M-13 ${face + 6}Q0 ${face + 4} 13 ${face + 6}`,
          YELLOW.deep,
          1.8,
        ),
      },
    )
  );
};
