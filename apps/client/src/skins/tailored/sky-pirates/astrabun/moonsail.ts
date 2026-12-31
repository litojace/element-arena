import {
  airLight,
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { stood } from "../../alma-mexicana/held";
import { lit } from "../../glow";
import { MALLET } from "../../stars-stripes/props/mallet-paw";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { INK, MOON, RED, WOOD } from "./cloth";

/** The sail, full of wind: a crescent moon bent to the mast by its two horns. */
const sail = (k: Kit) =>
  airLight(
    12,
    21,
    27,
    k.radial(
      "air",
      [12, 21, 27],
      [
        [0.3, MOON.mid, 0.6],
        [1, MOON.mid, 0],
      ],
    ),
  ) +
  lit(
    k.form(
      "M0 0Q19 0 25 13Q28 21 25 29Q19 42 0 42Q11 34 11 21Q11 8 0 0Z",
      k.linear(
        "sail",
        [4, 2, 26, 38],
        [
          [0, MOON.lit],
          [0.5, MOON.mid],
          [1, MOON.deep],
        ],
      ),
      line("M9 8Q20 8 28 12M11 21H30M9 34Q20 34 28 30", MOON.deep, 1.3, 0.8) +
        line("M10 3.4Q19 6 22.4 14", "#ffffff", 2.2),
    ),
    MOON.mid,
  );
/** Its mallet's place taken by a mast of its own, with a moonsail set on it. */
export const moonsail = (dir: RedesignView) => (k: Kit) =>
  stood(MALLET[dir], (long) => {
    const pole = `M0 0V${-long - 2}`,
      top = -long - 3;
    return (
      line(pole, INK, 8.4) +
      line(pole, WOOD.base, 5.6) +
      line(`M-1.4 -4V${-long + 2}`, WOOD.light, 1.3, 0.9) +
      line("M0 1V-5", INK, 10.4) +
      line("M0 .6V-4.6", GOLD.mid, 7.4) +
      // Away from its face in every view.
      group(
        group(sail(k), `translate(2 ${-long + 1})`),
        dir === "left" ? "scale(-1 1)" : "",
      ) +
      [-long + 3, -long + 41]
        .map(
          (y) => line(`M-3 ${y}H3`, INK, 6) + line(`M-3 ${y}H3`, GOLD.mid, 3.4),
        )
        .join("") +
      path(
        `M0 ${top}Q-7 ${top - 1} -14 ${top - 5}Q-9 ${top - 6} -13 ${top - 10}Q-6 ${top - 9} 0 ${top - 9}Z`,
        RED.base,
        ' stroke-width="1.7"',
      ) +
      flat(
        `M-1 ${top - 7}Q-6 ${top - 7.4} -9 ${top - 8}L-6 ${top - 6}Z`,
        RED.light,
        0.8,
      ) +
      dot(0, top - 9, 3.6, 3.6, INK) +
      dot(0, top - 9, 2.2, 2.2, GOLD.lit)
    );
  });
