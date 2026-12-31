import { group, line } from "../../../../champion-redesign/kit";
import { unframed } from "../../../../champion-redesign/frame";
import { TIDEFIN_WEAPON } from "../../../../champion-redesign/plush/back-weapons";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import type { Kit } from "../../types";
import { CHROME, INK } from "../props/paint";
import { FOAM, PINK } from "./cloth";

/** A paddle with a round leaf, its grip at (0, 0). */
const paddle = (k: Kit, long: number) => {
  const neck = -long * 0.42,
    top = -long - 3;
  return (
    line(`M0 6V${neck - 4}`, INK, 8) +
    line(`M0 6V${neck - 4}`, CHROME.deep, 5) +
    line(`M-1.2 4V${neck}`, CHROME.edge, 1.4, 0.9) +
    plate(
      k,
      "leaf",
      `M-3.4 ${neck + 3}Q-12 ${neck - 5} -11.4 ${(neck + top) / 2}Q-10.6 ${top} 0 ${top}Q10.6 ${top} 11.4 ${(neck + top) / 2}Q12 ${neck - 5} 3.4 ${neck + 3}Q0 ${neck + 5} -3.4 ${neck + 3}Z`,
      PINK,
      {
        span: [-11, top, 10, neck],
        rim: 1.4,
        inner:
          line(`M0 ${neck}V${top + 7}`, PINK.deep, 2) +
          line(`M-13 ${top + 9}H13`, FOAM.base, 4),
      },
    ) +
    line("M-5 7H5", INK, 7) +
    line("M-5 7H5", FOAM.base, 4)
  );
};
/** On its back where its blade was, so that its paw draws it from there. */
export const heldPaddle = (k: Kit, dir: RedesignView) => {
  const { grip, tip } = TIDEFIN_WEAPON.worn[dir],
    [x, y] = unframed(grip),
    [tx, ty] = unframed(tip);
  const lean = (Math.atan2(tx - x, y - ty) * 180) / Math.PI;
  return group(
    paddle(k, Math.hypot(tx - x, ty - y)),
    `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${lean.toFixed(1)})`,
  );
};
