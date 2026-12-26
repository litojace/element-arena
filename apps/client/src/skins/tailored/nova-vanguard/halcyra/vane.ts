import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { corpsStar } from "../kit/light";
import { CHANNEL, GOLD, INK, STEEL, WIND } from "./cloth";

/** A brass arrow that points into the wind, a fin of light for its tail. */
const vane = (k: Kit) =>
  line("M-13 0H12", INK, 5.6) +
  line("M-13 0H12", GOLD.mid, 3) +
  path("M-23 0L-12 -6.4V6.4Z", GOLD.mid, ' stroke-width="1.9"') +
  flat("M-20 -.8L-13.6 -4.4V-.8Z", GOLD.lit) +
  lit(
    k.form(
      "M6 -1Q10 -11 21 -11.6Q18 -5 19 0Q18 5 21 11.6Q10 11 6 1Z",
      k.linear(
        "fin",
        [6, 0, 21, 0],
        [
          [0, "#ffffff"],
          [0.5, WIND],
          [1, "#4fb0e8"],
        ],
      ),
      line("M10 -4Q13 -7.6 17 -8.6M10 4Q13 7.6 17 8.6", "#ffffff", 1.3),
    ),
    WIND,
  ) +
  dot(0, 0, 5.8, 5.8, INK) +
  dot(0, 0, 4.4, 4.4, GOLD.mid) +
  corpsStar(3.5, "#ffffff", CHANNEL);
const POLE: Record<RedesignView, { foot: string; top: string }> = {
  down: {
    foot: "M124 134Q166 134 167 100",
    top: "translate(167 96) rotate(-8) scale(-1 1)",
  },
  left: {
    foot: "M114 136Q162 136 164 106",
    top: "translate(164 102) rotate(-8) scale(-1 1)",
  },
  up: { foot: "M97 141Q36 138 33 100", top: "translate(33 96) rotate(8)" },
};
/** On a harness between its shoulders: it reads the wind over its left one. */
export const windVane = (k: Kit, dir: RedesignView) => {
  const { foot, top } = POLE[dir];
  return slungProp(
    "wind-vane",
    line(foot, INK, 6.4) +
      line(foot, STEEL.mid, 3.8) +
      line(foot, STEEL.lit, 1, 0.9) +
      (dir === "up"
        ? path(
            "M88 135Q98 131 107 136V147Q97 152 87 146Z",
            STEEL.mid,
            ' stroke-width="2"',
          ) + group(corpsStar(4.4, WIND, CHANNEL), "translate(97.4 141.4)")
        : "") +
      group(vane(k), top),
  );
};
