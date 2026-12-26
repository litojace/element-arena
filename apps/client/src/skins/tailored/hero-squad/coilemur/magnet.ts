import { flat, line } from "../../../../champion-redesign/kit";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import type { Kit } from "../../types";
import { COPPER, INK, RED } from "./cloth";

/** A horseshoe on a handle, upright on (0, 0), its two tips at `long`. */
export const magnet = (k: Kit, long: number) => {
  const top = -long + 6,
    y = (v: number) => top + v;
  const shoe = `M-13 ${y(0)}V${y(18)}Q-13 ${y(33)} 0 ${y(33)}Q13 ${y(33)} 13 ${y(18)}V${y(0)}H5V${y(18)}Q5 ${y(25)} 0 ${y(25)}Q-5 ${y(25)} -5 ${y(18)}V${y(0)}Z`,
    tips = `M-13 ${y(0)}V${y(9)}H-5V${y(0)}ZM5 ${y(0)}V${y(9)}H13V${y(0)}Z`,
    grip = `M0 0V${y(33)}`;
  return (
    line(grip, INK, 7) +
    line(grip, "#8a93ae", 4.6) +
    line(`M-1.2 -1V${y(34)}`, "#ffffff", 1.2, 0.8) +
    line(`M0 ${y(42)}V${y(35)}`, INK, 10.6) +
    line(`M0 ${y(42)}V${y(35)}`, COPPER.base, 7.4) +
    softGlow(
      k,
      { at: [0, y(1)], r: 23, color: "#8ff4ff" },
      k.form(
        shoe,
        k.linear(
          "shoe",
          [-13, y(6), 13, y(30)],
          [
            [0, RED.light],
            [0.3, RED.base],
            [1, RED.deep],
          ],
        ),
        flat(tips, "#e6fdff") +
          line(`M-13 ${y(9)}H-5M5 ${y(9)}H13`, INK, 1.7) +
          line(
            `M-10.6 ${y(12)}V${y(19)}Q-10 ${y(27)} -4 ${y(29.6)}`,
            "#ffffff",
            1.6,
            0.85,
          ),
        { kind: "seam" },
      ),
    )
  );
};
