import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { smallSun } from "../kit/sun";
import { BRASS, CHANNEL, HIDE, INK, STEEL, SUN } from "./cloth";

/** Its forge hammer: a square face, a peen behind, a small sun shut in the head. */
export const hammer = (k: Kit, long: number) =>
  line(`M0 0V${-long + 6}`, INK, 7.4) +
  line(`M0 0V${-long + 6}`, "#8a5230", 4.8) +
  line(`M-1.1 -1V${-long + 8}`, "#dc9a62", 1.3, 0.9) +
  line("M-3 -4H3M-3 -8H3", HIDE.light, 1.4) +
  dot(0, 0.6, 4.6, 3.2, INK) +
  dot(0, 0.4, 3.2, 2, BRASS.mid) +
  group(
    k.form(
      "M-20 -9.6Q-21.4 0 -20 9.6L-13 9L-10 8H10L17 5Q21 0 17 -5L10 -8H-10L-13 -9Z",
      clothFill(k, "head", STEEL, [0, -10, 0, 10]),
      flat("M-24 -12H-13V12H-24Z", "#ffffff", 0.22) +
        line("M-13 -10V10", STEEL.deep, 1.5) +
        line("M-18 -7Q0 -6 15 -4", "#ffffff", 1.6, 0.8),
    ) +
      path("M-9.6 -9.6H9.6V9.6H-9.6Z", BRASS.mid, ' stroke-width="1.9"') +
      line("M-8 -8H8", BRASS.lit, 1.5) +
      smallSun(k, "core", 5.4, {
        heart: SUN,
        edge: "#ff8a1f",
        ground: CHANNEL,
      }),
    `translate(0 ${-long})`,
  );
