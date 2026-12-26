import { flat, group, line, path } from "../../../../champion-redesign/kit";
import { unframed } from "../../../../champion-redesign/frame";
import { TIDEFIN_WEAPON } from "../../../../champion-redesign/plush/back-weapons";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { stood } from "../../alma-mexicana/held";
import type { Kit } from "../../types";
import { AQUA, CREAM, INK, PINK } from "./cloth";
import { star } from "../props/star";

/**
 * Its board on the back, where its blade lies and as long, so its paw draws it
 * from there to strike.
 */
const board = (k: Kit, long: number) => {
  const top = -long - 6;
  const shape = `M0 ${top}Q14 ${top + 24} 12.6 ${top + 56}Q12 ${-12} 6.4 4Q0 7 -6.4 4Q-12 ${-12} -12.6 ${top + 56}Q-14 ${top + 24} 0 ${top}Z`;
  return (
    // Two fins under the tail.
    path(
      "M-9 -8Q-17 -4 -17 4Q-11 4 -7 0ZM9 -8Q17 -4 17 4Q11 4 7 0Z",
      AQUA,
      ' stroke-width="1.8"',
    ) +
    k.form(
      shape,
      k.linear(
        "board",
        [-12, 0, 12, 0],
        [
          [0, "#ffffff"],
          [0.55, CREAM],
          [1, "#e8c08a"],
        ],
      ),
      flat(
        `M-20 ${top - 4}H20V${top + 26}Q0 ${top + 14} -20 ${top + 26}Z`,
        PINK,
      ) +
        flat(
          `M-20 ${top + 31}Q0 ${top + 19} 20 ${top + 31}V${top + 36}Q0 ${top + 24} -20 ${top + 36}Z`,
          AQUA,
        ) +
        flat("M-20 -15Q0 -23 20 -15V-20Q0 -28 -20 -20Z", AQUA) +
        flat("M-20 -11Q0 -19 20 -11V12H-20Z", PINK) +
        line(`M0 ${top}V8`, INK, 1.1, 0.55) +
        group(flat(star(8), "#ff9d2e"), `translate(0 ${(top - 8) / 2 + 4})`) +
        line(`M-7.4 ${top + 34}Q-9.4 ${top + 54} -8 ${-28}`, "#ffffff", 2, 0.9),
    )
  );
};
export const surfboard = (k: Kit, dir: RedesignView) => {
  const { grip, tip } = TIDEFIN_WEAPON.worn[dir];
  return stood({ foot: unframed(grip), top: unframed(tip) }, (long) =>
    board(k, long),
  );
};
/** The webbing it is slung by, over the shoulder and under the other arm. */
const SLING: Record<RedesignView, string> = {
  down: "M124 110Q109 131 67 148",
  left: "M101 110Q96 128 71 141",
  up: "M76 110Q91 131 133 148",
};
export const sling = (dir: RedesignView) => {
  const d = SLING[dir];
  return (
    line(d, INK, 6.8) +
    line(d, AQUA, 4.2) +
    `<path d="${d}" fill="none" stroke="${CREAM}" stroke-width="1" stroke-dasharray="2.4 2"/>`
  );
};
