import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import { group } from "../../../../champion-redesign/kit";
import { unframed } from "../../../../champion-redesign/frame";
import { TIDEFIN_WEAPON } from "../../../../champion-redesign/plush/back-weapons";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { leanOf } from "../kit/held";
import { CHANNEL, CORAL, FOAM, INK, NAVY, TIDE } from "./cloth";

/**
 * The riptide blade on its back, where its own lies and as long, so that its
 * paw draws it from there to strike: a fin of hard light in a navy hilt.
 */
const blade = (k: Kit, long: number) =>
  lit(
    k.form(
      `M-5.6 -13Q-9.6 ${-long * 0.45} -6 ${-long * 0.72}Q-3 ${-long * 0.9} 4 ${-long - 2}Q9 ${-long * 0.72} 8 ${-long * 0.5}Q7.4 ${-long * 0.3} 5.6 -13Z`,
      k.linear(
        "blade",
        [-8, 0, 8, 0],
        [
          [0, "#ffffff"],
          [0.4, "#b8f7ff"],
          [1, "#27b6e6"],
        ],
      ),
      flat(
        `M0 -10Q-2 ${-long * 0.5} 3.4 ${-long}L12 ${-long * 0.6}V-10Z`,
        TIDE,
        0.6,
      ) +
        line(
          `M0 -14Q-2 ${-long * 0.5} 2.6 ${-long * 0.86}`,
          "#ffffff",
          1.6,
          0.9,
        ),
    ),
    TIDE,
  ) +
  path("M-10.6 -15Q0 -10 10.6 -15L8.6 -8.4Q0 -5.4 -8.6 -8.4Z", CORAL.base, "") +
  line("M0 -7V5", INK, 8.4) +
  line("M0 -7V5", NAVY.base, 5.4) +
  line("M-2.4 -4.4L2.4 -2.4M-2.4 -.4L2.4 1.6", FOAM.base, 1.4) +
  dot(0, 7, 4.4, 4, INK) +
  dot(0, 7, 3, 2.7, CHANNEL) +
  dot(0, 7, 1.7, 1.5, TIDE);
export const riptideBlade = (k: Kit, dir: RedesignView) => {
  const { grip, tip } = TIDEFIN_WEAPON.worn[dir],
    foot = unframed(grip),
    top = unframed(tip);
  return group(
    blade(k, Math.hypot(top[0] - foot[0], top[1] - foot[1])),
    `translate(${foot[0].toFixed(1)} ${foot[1].toFixed(1)}) rotate(${leanOf({ foot, top }).toFixed(1)})`,
  );
};
