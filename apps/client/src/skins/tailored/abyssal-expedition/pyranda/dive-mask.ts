import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { browBand } from "../../neon-campus/props/brow-band";
import type { Kit } from "../../types";
import { CORAL, GLASS, SUIT } from "./cloth";

/** A two-lens swimmer's mask, pushed up off the eyes. */
const mask = (k: Kit) =>
  k.form(
    "M-27 -6Q-27 -13 -19 -13.6H19Q27 -13 27 -6Q27 6 17 7.4Q8 8 5 2Q0 -2.6 -5 2Q-8 8 -17 7.4Q-27 6 -27 -6Z",
    clothFill(k, "mask", CORAL, [-26, -13, 26, 8]),
    line("M-23.6 -9.6Q-20 -11.4 -10 -11.2H10", CORAL.light, 1.6, 0.9),
  ) +
  [-1, 1]
    .map((way) =>
      group(
        path(
          "M3.6 -5.4Q3.6 -9 8 -9.2H18Q23 -8.8 23 -4.6Q22.6 3 16 4Q10 4.2 7.6 -.4Q3.8 -2 3.6 -5.4Z",
          k.linear(
            way < 0 ? "lensl" : "lensr",
            [4, -9, 20, 4],
            [
              [0, "#e8fbff"],
              [0.4, GLASS],
              [1, "#2f86a6"],
            ],
          ),
          ' stroke-width="1.9"',
        ),
        `scale(${way} 1)`,
      ),
    )
    .join("") +
  flat(
    "M-20 -7L-14 -7L-18 1Q-20.4 -.6 -20.6 -4ZM8 -7.4L14 -7.4L10 .4Z",
    "#ffffff",
    0.8,
  );
/** On a rubber strap; behind the head only the strap shows. */
export const diveMask = (k: Kit, dir: RedesignView) =>
  browBand(k, dir, {
    head: "pyranda",
    brow: 68,
    nape: 75,
    tall: 6,
    thick: 0.2,
    cloth: SUIT,
  }) +
  (dir === "up"
    ? ""
    : group(
        mask(k),
        dir === "left"
          ? "translate(76 64) rotate(-12) scale(.6 1)"
          : "translate(100 64)",
      ));
