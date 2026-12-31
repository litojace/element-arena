import { flat, line, path } from "../../../../champion-redesign/kit";
import { plate } from "../../armor/steel";
import type { Kit } from "../../types";
import { CHROME, INK } from "../props/paint";
import { softLight } from "../../neon-campus/props/soft-light";
import { CREAM, LEMON, SIGNAL } from "./cloth";

/** A signal lamp on a short handle, shutters across its glass; it stands on (0, 0). */
export const signalLamp = (k: Kit, long: number) => {
  const y = -long;
  return (
    softLight(k, [0, y - 2, 25], SIGNAL) +
    line(`M0 0V${y + 14}`, INK, 8.6) +
    line(`M0 0V${y + 14}`, LEMON.base, 5.4) +
    line(`M-1.2 -1V${y + 15}`, LEMON.edge, 1.3, 0.9) +
    plate(
      k,
      "drum",
      `M-7 ${y + 15}Q-13.6 ${y + 10} -13.6 ${y - 2}Q-13.6 ${y - 14} 0 ${y - 15}Q13.6 ${y - 14} 13.6 ${y - 2}Q13.6 ${y + 10} 7 ${y + 15}Q0 ${y + 17} -7 ${y + 15}Z`,
      CREAM,
      { span: [-12, y - 12, 12, y + 12], rim: 1.2 },
    ) +
    path(
      `M-9.4 ${y - 1}A9.4 9.4 0 1 1 9.4 ${y - 1}A9.4 9.4 0 1 1 -9.4 ${y - 1}Z`,
      k.radial(
        "glass",
        [0, y - 1, 10],
        [
          [0, "#ffffff"],
          [0.5, "#fffab8"],
          [1, "#ffdc3a"],
        ],
      ),
      ' stroke-width="1.9"',
    ) +
    // The shutters it blinks its words with, all open.
    line(
      `M-8.4 ${y - 4.4}H8.4M-9.2 ${y - 0.4}H9.2M-8.4 ${y + 3.6}H8.4`,
      CHROME.deep,
      1.5,
    ) +
    flat(`M-5 ${y - 18.4}H5L3.4 ${y - 14}H-3.4Z`, INK) +
    flat(`M-3.4 ${y - 17}H3.4L2.4 ${y - 14.6}H-2.4Z`, LEMON.base)
  );
};
