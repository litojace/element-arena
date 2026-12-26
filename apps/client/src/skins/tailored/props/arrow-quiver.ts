import { flat, group, line, type Pt } from "../../../champion-redesign/kit";
import { clothFill, type Fabric } from "../fabric";
import type { Kit } from "../types";

/**
 * A lacquered quiver with its arrows, feathers up: a round tube wound with a
 * silk cord. Upright at (0, 0), the middle of its mouth.
 */
const SHAFT = "#e2b878",
  FEATHER = { base: "#fbf6ea", bar: "#3a2c4c" };
const arrow = (x: number, top: number, ink: string) =>
  line(`M${x} 2V${top - 1}`, ink, 3) +
  line(`M${x} 2V${top - 1}`, SHAFT, 1.4) +
  `<path d="M${x} ${top + 13}L${x - 3.4} ${top + 10.4}V${top + 1.4}L${x} ${top + 3.4}L${x + 3.4} ${top + 1.4}V${top + 10.4}Z" fill="${FEATHER.base}" stroke-width="1.5"/>` +
  flat(
    `M${x - 3} ${top + 5}L${x} ${top + 6.8}L${x + 3} ${top + 5}V${top + 8}L${x} ${top + 9.8}L${x - 3} ${top + 8}Z`,
    FEATHER.bar,
  ) +
  line(`M${x} ${top + 3}V${top + 13}`, ink, 0.8, 0.7);
export const arrowQuiver = (
  k: Kit,
  {
    at,
    turn,
    long,
    ink,
    tube,
    cord,
  }: {
    at: Pt;
    turn: number;
    long: number;
    ink: string;
    tube: Fabric;
    cord: string;
  },
) =>
  group(
    arrow(-4, -17, ink) +
      arrow(4, -18, ink) +
      arrow(0, -22, ink) +
      k.form(
        `M-7.4 0Q0 2.8 7.4 0L6 ${long}Q0 ${long + 3} -6 ${long}Z`,
        clothFill(k, "tube", tube, [-7, 0, 7, 0]),
        line(`M-4 3L-3.2 ${long - 2}`, tube.light, 1.6, 0.7) +
          line(
            [0.2, 0.3, 0.72, 0.82]
              .map((t) => `M-8 ${long * t}Q0 ${long * t + 3} 8 ${long * t}`)
              .join(""),
            cord,
            2,
          ),
      ) +
      // Its mouth, bound in brass.
      line("M-7 0.6Q0 3.4 7 0.6", ink, 4.6) +
      line("M-7 0.6Q0 3.4 7 0.6", "#e8bf5e", 2.4),
    `translate(${at.join(" ")}) rotate(${turn})`,
  );
